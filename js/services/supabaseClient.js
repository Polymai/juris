import { withTimeout } from "../lib/timeout.js";

const data = window.__DATA__ || {};
const config = window.__POLYMAI_SUPABASE_CONFIG__ || {};

export const APP_SCHEMA = data.appSchema || "app697_juris";
export const API_FUNCTION = data.functions?.api || "app697-juris-api";

let client = null;

export function getSupabase() {
  if (client) return client;
  const factory = window.supabase?.createClient;
  if (!factory || !config.url || !config.anonKey) return null;
  client = factory(config.url, config.anonKey, {
    db: { schema: APP_SCHEMA },
    auth: {
      storageKey: config.authStorageKey,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
  return client;
}

export function appTable(name) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Juris data connection is not available yet.");
  return supabase.schema(APP_SCHEMA).from(name);
}

export function getStoragePrefix() {
  return config.appStoragePrefix || data.storagePrefix || "polymai:app697:";
}

export function scopedStorageKey(key) {
  return `${getStoragePrefix()}${key}`;
}

export function getFunctionsBaseUrl() {
  return config.functionsBaseUrl || data.functions?.baseUrl || "";
}

export async function getSession() {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data: sessionData, error } = await supabase.auth.getSession();
  if (error) throw error;
  return sessionData.session || null;
}

export async function callAppApi(action, payload = {}, options = {}) {
  const session = await getSession();
  const baseUrl = getFunctionsBaseUrl();
  if (!baseUrl) throw new Error("Juris server actions are not configured.");
  if (!session?.access_token) throw new Error("Sign in before using this action.");

  return withTimeout(async (signal) => {
    const response = await fetch(`${baseUrl}/${API_FUNCTION}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ action, ...payload }),
      signal
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = json?.message || json?.error || `Request failed with ${response.status}`;
      throw new Error(message);
    }
    return json;
  }, options.timeout || 45000);
}
