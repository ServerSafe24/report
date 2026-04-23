// src/supabaseClient.js
// ─────────────────────────────────────────────────────────────────
// Cliente Supabase singleton.
// Las variables de entorno se configuran en Netlify:
//   VITE_SUPABASE_URL  = https://xxxx.supabase.co
//   VITE_SUPABASE_ANON = tu-anon-key-publica
// ─────────────────────────────────────────────────────────────────
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON;

if (!SUPABASE_URL || !SUPABASE_ANON) {
  console.error(
    "[Supabase] Faltan variables de entorno.\n" +
    "Agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON en Netlify → Site settings → Environment variables"
  );
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: {
    persistSession: true,         // mantiene la sesión en localStorage
    autoRefreshToken: true,       // renueva el token automáticamente
    detectSessionInUrl: true,     // captura el token del link de email
  },
});

// ─── Storage helpers ────────────────────────────────────────────
const BUCKET = "fieldreport-files";

/**
 * Sube una imagen (base64 dataURL) a Supabase Storage.
 * Devuelve la URL pública, o null si falla.
 */
export async function uploadImage(userId, reportId, paraId, base64DataUrl) {
  try {
    // Convertir base64 → Blob
    const [meta, data] = base64DataUrl.split(",");
    const mime = meta.match(/:(.*?);/)?.[1] || "image/jpeg";
    const binary = atob(data);
    const array  = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
    const blob = new Blob([array], { type: mime });
    const ext  = mime.split("/")[1] || "jpg";

    const path = `${userId}/${reportId}/${paraId}_${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
      contentType: mime,
      upsert: true,
    });
    if (error) throw error;

    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return urlData.publicUrl;
  } catch (e) {
    console.warn("[Storage] uploadImage failed:", e.message);
    return null; // fallback: mantener base64 local
  }
}

/**
 * Sube el PDF (Blob) a Supabase Storage.
 * Devuelve la URL pública, o null si falla.
 */
export async function uploadPDF(userId, reportId, pdfBlob) {
  try {
    const path = `${userId}/pdfs/${reportId}_${Date.now()}.pdf`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, pdfBlob, {
      contentType: "application/pdf",
      upsert: true,
    });
    if (error) throw error;
    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return urlData.publicUrl;
  } catch (e) {
    console.warn("[Storage] uploadPDF failed:", e.message);
    return null;
  }
}
