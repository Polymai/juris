export function renderLanding() {
  return `
    <section class="hero" aria-labelledby="hero-title">
      <img class="hero-image" src="${window.__DATA__?.heroImage || ""}" alt="Legal documents and a digital review workspace on a refined desk">
      <div class="hero-content">
        <div class="hero-copy">
          <span class="eyebrow fly-in fly-left">Personal legal clarity</span>
          <h1 class="fly-in fly-right" id="hero-title">Juris</h1>
          <p class="fly-in fly-left">Keep your private legal questions, contracts, housing papers, family documents, and saved answers in one calm place. Juris helps you understand what to check before you decide what to do next.</p>
          <div class="cluster fly-in fly-right">
            <a class="button primary" href="#auth?mode=signup" data-route="auth" data-mode="signup">Start Juris</a>
            <a class="button secondary" href="#auth?mode=signin" data-route="auth" data-mode="signin">Sign in</a>
          </div>
          <div class="hero-proof fly-in fly-left" aria-label="Juris capabilities">
            <span class="chip">Private matters</span>
            <span class="chip">Document risk checks</span>
            <span class="chip">Plain-language answers</span>
            <span class="chip">Saved history</span>
          </div>
        </div>
      </div>
    </section>
    <section class="landing-section">
      <div class="page-inner">
        <div class="section-head fly-in fly-left">
          <span class="eyebrow">For private legal moments</span>
          <h2>Start with the situation. Keep everything together.</h2>
          <p class="muted">Create a matter for a lease, purchase, inheritance question, employment issue, family document, or agreement you are trying to understand.</p>
        </div>
        <div class="grid three">
          <article class="card feature-card fly-in fly-right">
            <span class="badge">Questions</span>
            <h3>Ask in plain language</h3>
            <p class="muted">Describe the situation in your own words and keep the answer tied to the matter, jurisdiction, and facts.</p>
          </article>
          <article class="card feature-card fly-in fly-left">
            <span class="badge">Documents</span>
            <h3>Understand what you upload</h3>
            <p class="muted">Drop in PDFs, DOCX, text, or Markdown and get a readable risk score, summary, and list of questions to check.</p>
          </article>
          <article class="card feature-card fly-in fly-right">
            <span class="badge">Drafts</span>
            <h3>Prepare a starting point</h3>
            <p class="muted">Draft simple first versions from structured facts, then use them as a checklist before professional review.</p>
          </article>
        </div>
      </div>
    </section>
    <section class="landing-section">
      <div class="page-inner grid two">
        <div class="panel plan-panel stack fly-in fly-left">
          <span class="eyebrow">Plans</span>
          <h2>Use it when life creates paperwork.</h2>
          <p class="muted">Starter is enough for occasional questions. Juris Plus expands reviews and drafts when you have several active private matters.</p>
          <a class="button primary" href="#auth?mode=signup" data-route="auth" data-mode="signup">Create account</a>
        </div>
        <div class="faq-list" aria-label="Juris questions">
          <article class="faq-item fly-in fly-right">
            <h3>Does Juris replace a lawyer?</h3>
            <p class="muted">No. Juris helps you understand documents and prepare better questions. A qualified lawyer should review important decisions.</p>
          </article>
          <article class="faq-item fly-in fly-left">
            <h3>Can I keep each issue separate?</h3>
            <p class="muted">Yes. Keep housing, work, family, purchases, and agreements in separate private matters so the history stays readable.</p>
          </article>
          <article class="faq-item fly-in fly-right">
            <h3>What happens before billing is ready?</h3>
            <p class="muted">Free workspace actions remain visible, and paid actions show a clear setup state until provider provisioning is complete.</p>
          </article>
        </div>
      </div>
    </section>
  `;
}
