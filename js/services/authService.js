import { appTable, getSession, getStoragePrefix, getSupabase, scopedStorageKey } from "./supabaseClient.js";

function mapAuthError(error) {
  const message = error?.message || "";
  if (/already registered|already exists|User already/i.test(message)) {
    return "This email may already work for sign-in. Sign in instead, or reset your password.";
  }
  if (/invalid login|invalid credentials/i.test(message)) return "Email or password is incorrect.";
  if (/password/i.test(message) && /six|6|short/i.test(message)) return "Use a password with at least 6 characters.";
  return message || "Authentication failed.";
}

export async function restoreSession() {
  return getSession();
}

export async function fetchProfile(userId) {
  if (!userId) return { profile: null, preferences: null, needsProfile: false };
  const [{ data: profile, error: profileError }, { data: preferences, error: preferencesError }] = await Promise.all([
    appTable("profiles").select("*").eq("id", userId).maybeSingle(),
    appTable("preferences").select("*").eq("user_id", userId).maybeSingle()
  ]);
  if (profileError) throw profileError;
  if (preferencesError) throw preferencesError;
  return { profile, preferences, needsProfile: !profile };
}

export async function completeProfile(input = {}) {
  const session = await getSession();
  const user = session?.user;
  if (!user) throw new Error("Sign in before completing your profile.");
  const fullName = String(input.fullName || input.full_name || user.user_metadata?.full_name || "").trim();
  const defaultJurisdiction = String(input.defaultJurisdiction || input.default_jurisdiction || "United States").trim();
  const disclaimer = Boolean(input.legalDisclaimerAck || input.legal_disclaimer_ack);

  const { data: profile, error: profileError } = await appTable("profiles")
    .upsert({
      id: user.id,
      email: user.email,
      full_name: fullName || "Juris user",
      default_jurisdiction: defaultJurisdiction,
      legal_disclaimer_ack: disclaimer
    }, { onConflict: "id" })
    .select("*")
    .single();
  if (profileError) throw profileError;

  const { data: preferences, error: preferencesError } = await appTable("preferences")
    .upsert({
      user_id: user.id,
      output_language: input.outputLanguage || "English",
      tone: input.tone || "plain_english",
      email_updates: Boolean(input.emailUpdates)
    }, { onConflict: "user_id" })
    .select("*")
    .single();
  if (preferencesError) throw preferencesError;
  return { profile, preferences };
}

export async function signIn({ email, password }) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Juris data connection is not available yet.");
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(mapAuthError(error));
  return data.session;
}

export async function signUp({ email, password, fullName, defaultJurisdiction, legalDisclaimerAck }) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Juris data connection is not available yet.");
  const siteUrl = window.__POLYMAI_SUPABASE_CONFIG__?.siteUrl || `${window.location.origin}${window.location.pathname}`;
  window.localStorage.setItem(scopedStorageKey("pendingSignup"), JSON.stringify({
    email,
    fullName,
    defaultJurisdiction,
    createdAt: Date.now()
  }));
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: siteUrl,
      data: { full_name: fullName || "" }
    }
  });
  if (error) throw new Error(mapAuthError(error));
  if (data.session?.user) {
    await completeProfile({ fullName, defaultJurisdiction, legalDisclaimerAck });
  }
  return data.session;
}

export async function signOut() {
  const supabase = getSupabase();
  if (!supabase) return;
  const prefix = getStoragePrefix();
  Object.keys(window.localStorage)
    .filter((key) => key.startsWith(prefix) && !key.includes(":auth"))
    .forEach((key) => window.localStorage.removeItem(key));
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
