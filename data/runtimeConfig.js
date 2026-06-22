// Frontend-safe Juris runtime data. Keep app-owned browser storage keys scoped.
(function () {
  const supabaseConfig = window.__POLYMAI_SUPABASE_CONFIG__ || {};
  const stripeConfig = window.__POLYMAI_STRIPE_CONFIG__ || {};
  const storagePrefix = supabaseConfig.appStoragePrefix || "polymai:app697:";

  const data = Object.freeze({
    appId: "app697",
    appName: "Juris",
    appSchema: "app697_juris",
    heroImage: ["assets", "hero.png"].join(String.fromCharCode(47)),
    storageBucket: "app697-juris-documents",
    storagePrefix,
    legalDisclaimer:
      "Juris provides general legal information for private matters and document preparation. It is not a lawyer and does not replace advice from a qualified attorney.",
    defaultJurisdictions: [
      "Sweden",
      "United States",
      "California",
      "New York",
      "Texas",
      "Florida",
      "European Union",
      "United Kingdom"
    ],
    planLimits: {
      free: { label: "Starter", chats: 8, reviews: 2, agreements: 1 },
      premium: { label: "Juris Plus", chats: 120, reviews: 35, agreements: 20 }
    },
    pricingCatalog: [
      {
        key: "premium_monthly",
        planKey: "premium",
        name: "Juris Plus",
        amount: 2900,
        currency: "usd",
        interval: "month",
        active: true
      },
      {
        key: "company_due_diligence",
        planKey: "company_due_diligence",
        name: "Company due diligence check",
        amount: 900,
        currency: "usd",
        interval: "one_time",
        active: true
      }
    ],
    functions: {
      api: "app697-juris-api",
      stripeWebhook: "app697-juris-stripe-webhook",
      stripeWebhookRouter: "polymai-stripe-webhook-router",
      baseUrl: supabaseConfig.functionsBaseUrl || stripeConfig.functionsBaseUrl || ""
    }
  });

  window.__DATA__ = data;
})();
