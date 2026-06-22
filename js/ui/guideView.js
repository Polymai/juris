export function renderGuide() {
  const steps = [
    {
      label: "01",
      title: "Create a private matter",
      body: "Start with the real-life issue: housing, work, family, purchase, inheritance, or an agreement. Add the jurisdiction and a short summary so everything has context.",
      href: "#matters",
      cta: "Open matters"
    },
    {
      label: "02",
      title: "Ask with that matter selected",
      body: "Ask what to check, what a clause may mean, or what facts matter. Keep the facts specific so saved answers are useful later.",
      href: "#chat",
      cta: "Ask Juris"
    },
    {
      label: "03",
      title: "Review documents",
      body: "Upload or paste documents when you need a risk score, plain-language summary, and questions to raise before signing or responding.",
      href: "#reviews",
      cta: "Review docs"
    },
    {
      label: "04",
      title: "Draft a starting point",
      body: "Generate a first version from your facts, then treat it as a checklist or draft to review carefully before relying on it.",
      href: "#generator",
      cta: "Generate draft"
    }
  ];

  return `
    <section>
      <div class="route-head">
        <div class="route-title">
          <div class="route-title-top"><span class="motion-icon icon-guide" aria-hidden="true"></span><span class="eyebrow">Private matter guide</span></div>
          <h1>Start with the situation, then keep the record.</h1>
          <p class="muted">Juris works best when every question, document review, and draft is tied to the private matter it belongs to.</p>
        </div>
      </div>
      <div class="guide-layout">
        <section class="panel guide-primary">
          <span class="eyebrow">Recommended first action</span>
          <h2>Create your first private matter.</h2>
          <p class="muted">A matter gives Juris the context it needs: what happened, who is involved, which country or region applies, and what you are trying to decide.</p>
          <a class="button primary" href="#matters" data-route="matters">Create or update matter</a>
        </section>
        <section class="guide-steps" aria-label="Juris workflow">
          ${steps.map((step) => `
            <article class="guide-step">
              <span class="guide-step-index">${step.label}</span>
              <div class="stack tight">
                <h2>${step.title}</h2>
                <p class="muted">${step.body}</p>
                <a class="button ghost" href="${step.href}" data-route="${step.href.slice(1)}">${step.cta}</a>
              </div>
            </article>
          `).join("")}
        </section>
      </div>
    </section>
  `;
}
