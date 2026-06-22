import { appTable, getSupabase } from "./supabaseClient.js";

const data = window.__DATA__ || {};

export async function uploadDocument({ file, matterId, documentType }) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Juris storage is not available yet.");
  if (!file) throw new Error("Choose a document to upload.");
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user?.id;
  if (!userId) throw new Error("Sign in before uploading documents.");
  const safeName = file.name.replace(/[^a-z0-9_.-]+/gi, "-").toLowerCase();
  const path = `${data.appId}/${userId}/${Date.now()}-${safeName}`;
  const { error: uploadError } = await supabase.storage.from(data.storageBucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false
  });
  if (uploadError) throw uploadError;
  const { data: row, error } = await appTable("documents")
    .insert({
      matter_id: matterId || null,
      file_name: file.name,
      storage_path: path,
      document_type: documentType || "General document",
      status: "uploaded"
    })
    .select("*")
    .single();
  if (error) throw error;
  return row;
}

export async function createSignedDocumentUrl(path) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Juris storage is not available yet.");
  const { data: signed, error } = await supabase.storage.from(data.storageBucket).createSignedUrl(path, 600);
  if (error) throw error;
  return signed.signedUrl;
}
