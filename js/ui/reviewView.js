import { escapeHtml, formatDate, safeJson, truncate } from "../lib/dom.js";

function riskLevel(review) {
  return String(review.risk_level || "medium").toLowerCase();
}

function riskBadgeClass(review) {
  const level = riskLevel(review);
  return level === "high" ? "danger" : level === "medium" ? "warning" : "success";
}

function riskScore(review) {
  const stored = Number(review.risk_score);
  if (Number.isFinite(stored)) return Math.max(0, Math.min(100, Math.round(stored)));
  const level = riskLevel(review);
  if (level === "high") return 82;
  if (level === "low") return 22;
  return 52;
}

function renderRiskScore(review, compact = false) {
  const score = riskScore(review);
  const level = riskLevel(review);
  return `
    <div class="risk-score ${compact ? "compact" : ""}" aria-label="Risk score ${score} out of 100">
      <div class="risk-score-top">
        <span>${compact ? "Risk" : "Risk score"}</span>
        <strong>${score}</strong>
      </div>
      <div class="meter risk-meter ${riskBadgeClass(review)}" style="--value: ${score}%"><span></span></div>
      ${compact ? "" : `<small>${escapeHtml(level)} overall risk</small>`}
    </div>
  `;
}

function findingSeverityClass(severity) {
  const level = String(severity || "medium").toLowerCase();
  if (level === "high") return "danger";
  if (level === "low") return "success";
  return "warning";
}

function fallbackFindingTitle(finding, index) {
  const text = String(finding.detail || finding.summary || finding.description || "").replace(/\s+/g, " ").trim();
  if (!text) return `Finding ${index + 1}`;
  return truncate(text.replace(/[.!?].*$/, ""), 72);
}

function fallbackRecommendation(severity) {
  const level = String(severity || "medium").toLowerCase();
  if (level === "high") return "Do not sign until this point is clarified in writing and reviewed by a qualified attorney.";
  if (level === "low") return "Keep this point in the matter notes and confirm the wording matches what you expect before signing.";
  return "Ask the other party to clarify or amend this point in writing before you sign.";
}

function normalizeFinding(finding, index) {
  const item = finding && typeof finding === "object" ? finding : { detail: finding };
  const severity = String(item.severity || "medium").toLowerCase();
  const section = String(item.agreement_section || item.section_heading || item.clause_reference || item.clause || item.section || "").trim();
  const clause = String(item.clause_reference || item.clause || item.section || item.agreement_section || "").trim();
  return {
    title: String(item.title || item.issue || item.category || section || "").trim() || fallbackFindingTitle(item, index),
    severity: ["low", "medium", "high"].includes(severity) ? severity : "medium",
    detail: String(item.detail || item.summary || item.description || item.issue || "Juris found a point to check before you rely on this document.").trim(),
    recommendation: String(item.recommendation || item.recommended_action || item.action || item.next_step || "").trim() || fallbackRecommendation(severity),
    section,
    clause,
    why: String(item.why_it_matters || item.impact || item.reason || "").trim()
  };
}

function renderFindings(review) {
  const rawFindings = safeJson(review.findings, []);
  const findings = Array.isArray(rawFindings) ? rawFindings.map((finding, index) => normalizeFinding(finding, index)) : [];
  if (!findings?.length) return `<p class="muted">${escapeHtml(review.result_summary || "Review saved.")}</p>`;
  return `<div class="finding-list">${findings.map((finding, index) => `
    <details class="finding-detail" ${index === 0 ? "open" : ""}>
      <summary>
        <span class="finding-summary-copy">
          <strong>${escapeHtml(finding.title)}</strong>
          ${finding.section ? `<small>${escapeHtml(finding.section)}</small>` : ""}
        </span>
        <span class="badge ${findingSeverityClass(finding.severity)}">${escapeHtml(finding.severity)}</span>
      </summary>
      <div class="finding-body">
        <p>${escapeHtml(finding.detail)}</p>
        <div class="finding-note section-reference">
          <strong>Agreement section</strong>
          <p>${escapeHtml(finding.section || finding.clause || "Not specified in the document")}</p>
          ${finding.clause && finding.clause !== finding.section ? `<small>${escapeHtml(finding.clause)}</small>` : ""}
        </div>
        ${finding.why ? `<div class="finding-note"><strong>Why it matters</strong><p>${escapeHtml(finding.why)}</p></div>` : ""}
        <div class="finding-note recommendation">
          <strong>Recommendation</strong>
          <p>${escapeHtml(finding.recommendation)}</p>
        </div>
      </div>
    </details>
  `).join("")}</div>`;
}

export function renderReviews(state) {
  const latest = state.data.reviews[0];
  return `
    <section>
      <div class="route-head">
        <div class="route-title">
          <div class="route-title-top"><span class="motion-icon icon-review" aria-hidden="true"></span><span class="eyebrow">Document check</span></div>
          <h1>Review a private document</h1>
          <p class="muted">Upload contracts, letters, forms, or other legal documents, then save the risk score and summary to a matter.</p>
        </div>
      </div>
      <div class="grid two">
        <form class="panel stack" data-form="review">
          <div class="grid two">
            <div class="field">
              <label for="review-title">Title</label>
              <input class="input" id="review-title" name="title" required placeholder="Rental agreement review">
            </div>
            <div class="field">
              <label for="review-type">Document type</label>
              <input class="input" id="review-type" name="documentType" value="Private agreement">
            </div>
          </div>
          <div class="grid two">
            <div class="field">
              <label for="review-matter">Matter</label>
              <select class="select" id="review-matter" name="matterId">
                <option value="">No linked private matter</option>
                ${state.data.matters.map((matter) => `<option value="${escapeHtml(matter.id)}">${escapeHtml(matter.title)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="review-jurisdiction">Jurisdiction</label>
              <input class="input" id="review-jurisdiction" name="jurisdiction" value="${escapeHtml(state.profile?.default_jurisdiction || "United States")}">
            </div>
          </div>
          <div class="document-drop field" data-drop-zone>
            <input class="document-input" id="document-file" name="documentFile" type="file" accept=".pdf,.docx,.txt,.text,.md,.markdown" multiple>
            <label class="document-drop-label" for="document-file">
              <span class="document-drop-icon" aria-hidden="true"></span>
              <span>
                <strong>Drop documents here or browse</strong>
                <small>PDF, DOCX, TXT, or Markdown. Multiple documents are separated in the review text.</small>
              </span>
            </label>
            <div class="document-file-list" data-file-list></div>
            <small data-file-help>Juris extracts readable text before review and stores uploads privately.</small>
          </div>
          <div class="field">
            <label for="review-source">Document text</label>
            <textarea class="textarea" id="review-source" name="sourceText" placeholder="Extracted document text appears here, or paste text manually."></textarea>
          </div>
          <button class="button primary" type="submit">Check document</button>
        </form>
        <section class="panel stack">
          <div class="split">
            <h2>Latest check</h2>
            ${latest ? `<span class="badge ${riskBadgeClass(latest)}">${escapeHtml(riskLevel(latest))}</span>` : ""}
          </div>
          ${latest ? `
            <article class="review-output stack">
              <h3>${escapeHtml(latest.title)}</h3>
              ${renderRiskScore(latest)}
              <p class="muted">${escapeHtml(latest.result_summary || "")}</p>
              ${renderFindings(latest)}
            </article>
          ` : `<p class="muted compact-empty">Risk score, findings, and a plain-language summary will appear here after the first document check.</p>`}
        </section>
      </div>
      <section class="panel stack" style="margin-top: var(--space-6);">
        <h2>Saved document checks</h2>
        ${state.data.reviews.length ? `<div class="list">${state.data.reviews.map((review) => `
          <article class="list-item">
            <div class="split"><strong>${escapeHtml(review.title)}</strong><span class="badge ${riskBadgeClass(review)}">${escapeHtml(riskLevel(review))}</span></div>
            ${renderRiskScore(review, true)}
            <p class="muted">${escapeHtml(truncate(review.result_summary, 160))}</p>
            <small>${formatDate(review.created_at)}</small>
          </article>
        `).join("")}</div>` : `<p class="muted compact-empty">No saved document checks yet.</p>`}
      </section>
    </section>
  `;
}
