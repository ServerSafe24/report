// src/useReports.js
// ─────────────────────────────────────────────────────────────────
// Hook central de datos con:
//  • Supabase como fuente de verdad
//  • Cola offline (localStorage) con reintento automático
//  • Realtime: cambios de otros usuarios se reflejan en vivo
//  • uploadImage: sube imágenes a Storage y reemplaza base64
// ─────────────────────────────────────────────────────────────────
import { useState, useEffect, useRef, useCallback } from "react";
import { supabase, uploadImage } from "./supabaseClient";

const QUEUE_KEY = "fieldreport_offline_queue_v1";
const CACHE_KEY = "fieldreport_cache_v1";

const loadQueue = () => { try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch { return []; } };
const saveQueue = (q) => { try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch {} };
const loadCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "[]"); } catch { return []; } };
const saveCache = (r) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(r)); } catch {} };

export function useReports(user) {
  const [reports,       setReports]       = useState(loadCache);
  const [loading,       setLoading]       = useState(false);
  const [syncing,       setSyncing]       = useState(false);
  const [offlineQueue,  setOfflineQueue]  = useState(loadQueue);
  const [isOnline,      setIsOnline]      = useState(navigator.onLine);
  const realtimeRef = useRef(null);

  // ── Online/offline detection ──────────────────────────────────
  useEffect(() => {
    const on  = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener("online",  on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  // ── Persist cache whenever reports change ─────────────────────
  useEffect(() => { saveCache(reports); }, [reports]);
  useEffect(() => { saveQueue(offlineQueue); }, [offlineQueue]);

  // ── Fetch all reports (own + shared) from Supabase ────────────
  const fetchReports = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      setReports(data || []);
    } catch (e) {
      console.warn("[useReports] fetchReports:", e.message);
      // Fallback: usar cache local
    }
    setLoading(false);
  }, [user]);

  // ── Initial fetch ─────────────────────────────────────────────
  useEffect(() => {
    if (user) fetchReports();
  }, [user, fetchReports]);

  // ── Realtime subscription ─────────────────────────────────────
  useEffect(() => {
    if (!user) return;

    // Desuscribir canal anterior si existe
    if (realtimeRef.current) supabase.removeChannel(realtimeRef.current);

    const channel = supabase
      .channel("reports-changes")
      .on("postgres_changes",
        { event: "*", schema: "public", table: "reports" },
        (payload) => {
          if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
            setReports(prev => {
              const exists = prev.findIndex(r => r.id === payload.new.id);
              if (exists >= 0) {
                const next = [...prev];
                next[exists] = payload.new;
                return next;
              }
              return [payload.new, ...prev];
            });
          }
          if (payload.eventType === "DELETE") {
            setReports(prev => prev.filter(r => r.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    realtimeRef.current = channel;
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  // ── Flush offline queue when back online ──────────────────────
  useEffect(() => {
    if (isOnline && offlineQueue.length > 0 && user) {
      flushQueue();
    }
  }, [isOnline, user]); // eslint-disable-line

  const flushQueue = async () => {
    if (!user || !isOnline) return;
    setSyncing(true);
    const queue = loadQueue();
    const failed = [];
    for (const op of queue) {
      try {
        if (op.type === "upsert") {
          await upsertToSupabase(op.report);
        } else if (op.type === "delete") {
          await supabase.from("reports").delete().eq("id", op.id);
        }
      } catch {
        failed.push(op);
      }
    }
    setOfflineQueue(failed);
    saveQueue(failed);
    if (failed.length === 0) await fetchReports();
    setSyncing(false);
  };

  // ── Upsert a report to Supabase (with image upload) ───────────
  const upsertToSupabase = async (report) => {
    // Subir imágenes base64 a Storage y reemplazarlas por URLs
    const processedSections = {};
    for (const [sec, paras] of Object.entries(report.sections || {})) {
      processedSections[sec] = await Promise.all(
        paras.map(async (para) => {
          const processedImages = await Promise.all(
            (para.images || []).map(async (img) => {
              // Solo subir si es base64 (no URL de Storage ya existente)
              if (img.src && img.src.startsWith("data:")) {
                const url = await uploadImage(report.user_id, report.id, para.id, img.src);
                return url ? { ...img, src: url } : img;
              }
              return img;
            })
          );
          return { ...para, images: processedImages };
        })
      );
    }

    const payload = {
      ...report,
      sections:   processedSections,
      user_id:    report.user_id,
      user_email: report.user_email,
      user_name:  report.user_name,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("reports")
      .upsert(payload, { onConflict: "id" })
      .select();

    if (error) {
      console.error("[reports upsert error]", error);
      throw error;
    }

    return payload;
  };

  // ── PUBLIC: save report ───────────────────────────────────────
  const saveReport = useCallback(async (draft) => {
    if (!user) return draft;

    const existing = reports.find(x => x.id === draft.id);
    const currentStatus = existing?.status;
    const finalStatus = currentStatus === "sent" ? "sent" : (draft.status || currentStatus || "draft");

    const report = {
      ...draft,
      status:     finalStatus,
      user_id:    user.id,
      user_email: user.email,
      user_name:  user.user_metadata?.full_name || user.email?.split("@")[0] || "",
    };

    // Optimistic update local
    setReports(prev =>
      prev.some(x => x.id === report.id)
        ? prev.map(x => x.id === report.id ? report : x)
        : [report, ...prev]
    );

    if (isOnline) {
      try {
        const saved = await upsertToSupabase(report);
        // Actualizar con versión del servidor (URLs de Storage en lugar de base64)
        setReports(prev => prev.map(x => x.id === saved.id ? saved : x));
        return saved;
      } catch (e) {
        console.warn("[useReports] saveReport online failed, queuing:", e.message);
        setOfflineQueue(q => [...q, { type: "upsert", report }]);
      }
    } else {
      setOfflineQueue(q => [...q, { type: "upsert", report }]);
    }
    return report;
  }, [user, reports, isOnline]); // eslint-disable-line

  // ── PUBLIC: mark as sent ──────────────────────────────────────
  const markSent = useCallback(async (reportId) => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: "sent" } : r));
    if (isOnline && user) {
      try {
        await supabase.from("reports").update({ status: "sent" }).eq("id", reportId);
      } catch (e) {
        console.warn("[useReports] markSent failed:", e.message);
        setOfflineQueue(q => [...q, { type: "upsert", report: reports.find(r => r.id === reportId) }]);
      }
    }
  }, [isOnline, user, reports]);

  // ── PUBLIC: delete report ─────────────────────────────────────
  const deleteReport = useCallback(async (id) => {
    setReports(prev => prev.filter(r => r.id !== id));
    if (isOnline && user) {
      try {
        await supabase.from("reports").delete().eq("id", id);
      } catch (e) {
        setOfflineQueue(q => [...q, { type: "delete", id }]);
      }
    } else {
      setOfflineQueue(q => [...q, { type: "delete", id }]);
    }
  }, [isOnline, user]);

  return {
    reports,
    loading,
    syncing,
    isOnline,
    offlineQueue,
    saveReport,
    markSent,
    deleteReport,
    refresh: fetchReports,
    pendingSync: offlineQueue.length,
  };
}
