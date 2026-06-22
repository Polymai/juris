import { appTable, getSession } from "./supabaseClient.js";

function currentPeriodStart() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
}

async function required(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function loadWorkspace(userId) {
  if (!userId) return {};
  const periodStart = currentPeriodStart();
  const [
    matters,
    conversations,
    documents,
    reviews,
    companyReports,
    agreements,
    usage,
    payments
  ] = await Promise.all([
    required(appTable("matters").select("*").order("updated_at", { ascending: false }).limit(30)),
    required(appTable("conversations").select("*").order("updated_at", { ascending: false }).limit(30)),
    required(appTable("documents").select("*").order("created_at", { ascending: false }).limit(30)),
    required(appTable("reviews").select("*").order("created_at", { ascending: false }).limit(30)),
    required(appTable("company_reports").select("*").order("created_at", { ascending: false }).limit(30)),
    required(appTable("agreements").select("*").order("updated_at", { ascending: false }).limit(30)),
    required(appTable("usage_periods").select("*").eq("period_start", periodStart).maybeSingle()),
    required(appTable("payments").select("*").order("created_at", { ascending: false }).limit(12))
  ]);
  return { matters, conversations, documents, reviews, companyReports, agreements, usage, payments };
}

export async function loadConversationMessages(conversationId) {
  if (!conversationId) return [];
  return required(appTable("messages").select("*").eq("conversation_id", conversationId).order("created_at", { ascending: true }));
}

export async function createMatter(input) {
  return required(appTable("matters")
    .insert({
      title: String(input.title || "").trim(),
      client_name: String(input.clientName || input.client_name || "").trim(),
      jurisdiction: String(input.jurisdiction || "United States").trim(),
      matter_type: String(input.matterType || input.matter_type || "General").trim(),
      status: String(input.status || "active").trim(),
      summary: String(input.summary || "").trim()
    })
    .select("*")
    .single());
}

export async function updateMatter(id, input) {
  return required(appTable("matters")
    .update({
      title: String(input.title || "").trim(),
      client_name: String(input.clientName || input.client_name || "").trim(),
      jurisdiction: String(input.jurisdiction || "United States").trim(),
      matter_type: String(input.matterType || input.matter_type || "General").trim(),
      status: String(input.status || "active").trim(),
      summary: String(input.summary || "").trim()
    })
    .eq("id", id)
    .select("*")
    .single());
}

export async function savePreferences(input) {
  const session = await getSession();
  const userId = session?.user?.id;
  if (!userId) throw new Error("Sign in before saving preferences.");
  return required(appTable("preferences")
    .upsert({
      user_id: userId,
      output_language: input.outputLanguage || input.output_language || "English",
      tone: input.tone || "plain_english",
      email_updates: Boolean(input.emailUpdates || input.email_updates)
    }, { onConflict: "user_id" })
    .select("*")
    .single());
}
