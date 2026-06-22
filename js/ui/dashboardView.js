import { escapeHtml, formatDate, truncate } from "../lib/dom.js";

function usageMetric(label, used, limit) {
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return `
    <div class="metric">
      <span class="label">${escapeHtml(label)}</span>
      <strong>${used} / ${limit}</strong>
      <div class="meter" aria-hidden="true"><span style="--value:${pct}%"></span></div>
    </div>
  `;
}

function recentList(items, empty, formatter) {
  if (!items?.length) return `<div class="empty-state">${escapeHtml(empty)}</div>`;
  return `<div class="list">${items.slice(0, 4).map(formatter).join("")}</div>`;
}

export function renderDashboard(state) {
  const planKey = state.profile?.plan_key === "premium" ? "premium" : "free";
  const limits = window.__DATA__.planLimits[planKey];
  const usage = state.data.usage || {};
  return `
    <section>
      <div class="route-head">
        <div class="route-title">
          <div class="route-title-top"><span class="motion-icon icon-dashboard" aria-hidden="true"></span><span class="eyebrow">My legal overview</span></div>
          <h1>Your private matters</h1>
          <p class="muted">Open a personal matter, continue a question, or review a document before the next decision.</p>
        </div>
        <div class="cluster">
          <a class="button primary" href="#chat" data-route="chat">Ask Juris</a>
          <a class="button secondary" href="#matters" data-route="matters">New private matter</a>
        </div>
      </div>
      <div class="grid three">
        ${usageMetric("Assistant", usage.chat_count || 0, limits.chats)}
        ${usageMetric("Reviews", usage.review_count || 0, limits.reviews)}
        ${usageMetric("Drafts", usage.agreement_count || 0, limits.agreements)}
      </div>
      <div class="grid two" style="margin-top: var(--space-6);">
        <section class="panel stack">
          <div class="split">
          <h2>Recent private matters</h2>
            <a class="button ghost" href="#matters" data-route="matters">View all</a>
          </div>
          ${recentList(state.data.matters, "No matters yet. Create one for a contract, housing issue, family document, purchase, or other private legal question.", (matter) => `
            <article class="list-item">
              <div class="split"><strong>${escapeHtml(matter.title)}</strong><span class="badge">${escapeHtml(matter.status)}</span></div>
              <span class="muted">${escapeHtml(matter.jurisdiction || "Jurisdiction not set")} · ${escapeHtml(matter.matter_type || "General")}</span>
              <small>Updated ${formatDate(matter.updated_at)}</small>
            </article>
          `)}
        </section>
        <section class="panel stack">
          <div class="split">
            <h2>Saved guidance</h2>
            <a class="button ghost" href="#reviews" data-route="reviews">Review docs</a>
          </div>
          ${recentList([...state.data.reviews, ...state.data.agreements].sort((a, b) => new Date(b.created_at || b.updated_at) - new Date(a.created_at || a.updated_at)), "Document reviews and drafts will appear here after Juris saves them.", (item) => `
            <article class="list-item">
              <strong>${escapeHtml(item.title)}</strong>
              <span class="muted">${escapeHtml(truncate(item.result_summary || item.draft || item.terms || "Saved legal work", 130))}</span>
              <small>${formatDate(item.created_at || item.updated_at)}</small>
            </article>
          `)}
        </section>
      </div>
    </section>
  `;
}
