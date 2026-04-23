import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "./supabaseClient";

export function useClients(user) {
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const realtimeRef = useRef(null);

  const fetchClients = useCallback(async () => {
    if (!user) return;
    setLoadingClients(true);
    try {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .order("name", { ascending: true });

      if (error) throw error;
      setClients(data || []);
    } catch (e) {
      console.warn("[useClients] fetchClients:", e.message);
    } finally {
      setLoadingClients(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) fetchClients();
  }, [user, fetchClients]);

  useEffect(() => {
    if (!user) return;

    if (realtimeRef.current) supabase.removeChannel(realtimeRef.current);

    const channel = supabase
      .channel("clients-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "clients" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setClients((prev) =>
              [...prev, payload.new].sort((a, b) =>
                (a.name || "").localeCompare(b.name || "", "es", { sensitivity: "base" })
              )
            );
          }

          if (payload.eventType === "UPDATE") {
            setClients((prev) =>
              prev
                .map((c) => (c.id === payload.new.id ? payload.new : c))
                .sort((a, b) =>
                  (a.name || "").localeCompare(b.name || "", "es", { sensitivity: "base" })
                )
            );
          }

          if (payload.eventType === "DELETE") {
            setClients((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    realtimeRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const createClient = useCallback(async (payload) => {
    const clean = {
      name: (payload.name || "").trim(),
      ruc: (payload.ruc || "").trim(),
      address: (payload.address || "").trim(),
      phone: (payload.phone || "").trim(),
      email: (payload.email || "").trim(),
    };

    const { data, error } = await supabase
      .from("clients")
      .insert(clean)
      .select()
      .single();

    if (error) throw error;

    setClients((prev) =>
      [...prev, data].sort((a, b) =>
        (a.name || "").localeCompare(b.name || "", "es", { sensitivity: "base" })
      )
    );

    return data;
  }, []);

  const updateClient = useCallback(async (id, payload) => {
    const clean = {
      name: (payload.name || "").trim(),
      ruc: (payload.ruc || "").trim(),
      address: (payload.address || "").trim(),
      phone: (payload.phone || "").trim(),
      email: (payload.email || "").trim(),
    };

    const { data, error } = await supabase
      .from("clients")
      .update(clean)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    setClients((prev) =>
      prev
        .map((c) => (c.id === id ? data : c))
        .sort((a, b) =>
          (a.name || "").localeCompare(b.name || "", "es", { sensitivity: "base" })
        )
    );

    return data;
  }, []);

  const deleteClient = useCallback(async (id) => {
    const { error } = await supabase.from("clients").delete().eq("id", id);
    if (error) throw error;

    setClients((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return {
    clients,
    loadingClients,
    fetchClients,
    createClient,
    updateClient,
    deleteClient,
  };
}