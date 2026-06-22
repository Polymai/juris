import { escapeHtml, formatDate, safeJson, truncate } from "../lib/dom.js";
import { pricingLabel } from "../services/billingService.js";

function levelClass(level) {
  const value = String(level || "medium").toLowerCase();
  if (value === "high") return "danger";
  if (value === "low") return "success";
  return "warning";
}

function score(report) {
  const value = Number(report.total_risk_score);
  return Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : 50;
}

function renderCompanyScore(report) {
  const riskScore = score(report);
  const level = String(report.total_risk_level || "medium").toLowerCase();
  return `
    <div class="risk-score" aria-label="Company risk score ${riskScore} out of 100">
      <div class="risk-score-top">
        <span>Total risk</span>
        <strong>${riskScore}</strong>
      </div>
      <div class="meter risk-meter ${levelClass(level)}" style="--value: ${riskScore}%"><span></span></div>
      <small>${escapeHtml(level)} company risk</small>
    </div>
  `;
}

function renderCategories(report) {
  const categories = safeJson(report.risk_categories, []);
  if (!categories?.length) return `<p class="muted compact-empty">No category breakdown saved.</p>`;
  return `<div class="list">${categories.map((category) => {
    const categoryScore = Number.isFinite(Number(category.score)) ? Math.round(Number(category.score)) : 50;
    const level = String(category.level || "medium").toLowerCase();
    return `
      <article class="list-item">
        <div class="split"><strong>${escapeHtml(category.name || "Risk category")}</strong><span class="badge ${levelClass(level)}">${escapeHtml(level)} · ${categoryScore}</span></div>
        <p class="muted">${escapeHtml(category.summary || "")}</p>
        ${category.evidence ? `<small>${escapeHtml(category.evidence)}</small>` : ""}
      </article>
    `;
  }).join("")}</div>`;
}

function renderSources(report) {
  const sources = safeJson(report.sources, []);
  if (!sources?.length) return `<p class="muted compact-empty">No public sources were saved for this report.</p>`;
  return `<div class="source-list">${sources.slice(0, 8).map((source) => `
    <a class="source-item" href="${escapeHtml(source.url || "#")}" target="_blank" rel="noreferrer">
      <strong>${escapeHtml(source.title || source.publisher || "Source")}</strong>
      <span>${escapeHtml(source.publisher || source.date_or_accessed || source.url || "")}</span>
    </a>
  `).join("")}</div>`;
}

function paymentCounts(state) {
  const userId = state.user?.id || "";
  const paid = state.data.payments.filter((payment) => payment.plan_key === "company_due_diligence" && payment.status === "paid").length;
  const used = state.data.companyReports.filter((report) => report.user_id === userId && report.payment_id).length;
  return { paid, used, available: Math.max(0, paid - used) };
}

export function renderCompanyCheck(state) {
  const completeReports = state.data.companyReports.filter((report) => (report.status || "complete") === "complete");
  const latest = completeReports[0];
  const progress = state.companyCheckProgress || null;
  const counts = paymentCounts(state);
  const ddProduct = (window.__DATA__?.pricingCatalog || []).find((item) => item.key === "company_due_diligence");
  return `
    <section>
      <div class="route-head">
        <div class="route-title">
          <div class="route-title-top"><span class="motion-icon icon-company" aria-hidden="true"></span><span class="eyebrow">Paid company check</span></div>
          <h1>Check a company before you do business.</h1>
          <p class="muted">Run a public-web due diligence screen for sanctions, corruption, human rights, data protection, adverse media, and identity consistency.</p>
        </div>
        <button class="button primary" type="button" data-action="start-company-checkout">
          Buy DD check${ddProduct ? ` · ${escapeHtml(pricingLabel(ddProduct))}` : ""}
        </button>
      </div>
      <div class="grid two">
        <form class="panel stack" data-form="company-report">
          <div class="notice">
            <span>This is an extra paid service. Existing company reports are shared with all signed-in Juris users.</span>
          </div>
          <div class="grid two">
            <div class="field">
              <label for="company-name">Company name</label>
              <input class="input" id="company-name" name="companyName" required placeholder="Example AB">
            </div>
            <div class="field">
              <label for="company-jurisdiction">Country or jurisdiction</label>
              <input class="input" id="company-jurisdiction" name="jurisdiction" value="${escapeHtml(state.profile?.default_jurisdiction || "Sweden")}">
            </div>
          </div>
          <div class="grid two">
            <div class="field">
              <label for="identifier-type">Identifier type</label>
              <select class="select" id="identifier-type" name="identifierType">
                <option value="organization_number">Organization number</option>
                <option value="duns">DUNS number</option>
                <option value="vat">VAT number</option>
                <option value="registration_number">Registration number</option>
                <option value="lei">LEI</option>
              </select>
            </div>
            <div class="field">
              <label for="identifier-value">Identifier value</label>
              <input class="input" id="identifier-value" name="identifierValue" required placeholder="556000-0000">
            </div>
          </div>
          <div class="field">
            <label for="company-website">Website, if known</label>
            <input class="input" id="company-website" name="website" placeholder="https://example.com">
          </div>
          ${progress ? `
            <div class="progress-card" role="status" aria-live="polite">
              <div class="split"><strong>${escapeHtml(progress.label || "Researching company")}</strong><span>${Number(progress.percent || 0)}%</span></div>
              <div class="meter"><span style="--value:${Number(progress.percent || 0)}%"></span></div>
              <small>Public web research can take a minute. Keep this tab open.</small>
            </div>
          ` : ""}
          <button class="button primary" type="submit">Run company check</button>
          <p class="muted">Available paid checks: ${counts.available}. If the same identifier already exists, Juris opens the shared saved report without consuming a check.</p>
        </form>
        <section class="panel stack">
          <div class="split">
            <h2>Latest shared report</h2>
            ${latest ? `<span class="badge ${levelClass(latest.total_risk_level)}">${escapeHtml(latest.total_risk_level || "medium")}</span>` : ""}
          </div>
          ${latest ? `
            <article class="review-output stack">
              <h3>${escapeHtml(latest.company_name)}</h3>
              <p class="muted">${escapeHtml(latest.identifier_type)} · ${escapeHtml(latest.identifier_value)} · ${escapeHtml(latest.jurisdiction || "")}</p>
              ${renderCompanyScore(latest)}
              <p class="muted">${escapeHtml(latest.executive_summary || "")}</p>
              ${renderCategories(latest)}
              <h3>Sources</h3>
              ${renderSources(latest)}
            </article>
          ` : `<p class="muted compact-empty">Company risk reports will appear here after the first paid check is saved.</p>`}
        </section>
      </div>
      <section class="panel stack" style="margin-top: var(--space-6);">
        <h2>Shared company reports</h2>
        ${completeReports.length ? `<div class="list">${completeReports.map((report) => `
          <article class="list-item">
            <div class="split"><strong>${escapeHtml(report.company_name)}</strong><span class="badge ${levelClass(report.total_risk_level)}">${score(report)}</span></div>
            <span class="muted">${escapeHtml(report.identifier_type)} · ${escapeHtml(report.identifier_value)} · ${escapeHtml(report.jurisdiction || "")}</span>
            <p class="muted">${escapeHtml(truncate(report.executive_summary || "Shared company risk report", 180))}</p>
            <small>${formatDate(report.created_at)}</small>
          </article>
        `).join("")}</div>` : `<p class="muted compact-empty">No shared company reports yet.</p>`}
      </section>
    </section>
  `;
}
