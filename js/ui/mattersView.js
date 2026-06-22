import { escapeHtml, formatDate } from "../lib/dom.js";

export function renderMatters(state) {
  const selected = state.data.matters.find((matter) => matter.id === state.selectedMatterId) || state.data.matters[0];
  return `
    <section>
      <div class="route-head">
        <div class="route-title">
          <div class="route-title-top"><span class="motion-icon icon-matter" aria-hidden="true"></span><span class="eyebrow">Private matters</span></div>
          <h1>My matters</h1>
          <p class="muted">Keep each private issue separate: documents, questions, summaries, and drafts stay in the right place.</p>
        </div>
      </div>
      <div class="matter-workspace">
        <section class="panel stack">
          <div class="split">
            <div>
              <h2>All private matters</h2>
              <p class="muted">Select a matter to update details or use it across questions, document checks, and drafts.</p>
            </div>
            <span class="badge">${state.data.matters.length} saved</span>
          </div>
          ${state.data.matters.length ? `<div class="matter-list">${state.data.matters.map((matter) => `
            <button class="matter-list-item ${matter.id === selected?.id ? "active" : ""}" type="button" data-action="select-matter" data-id="${escapeHtml(matter.id)}">
              <span class="matter-list-top">
                <strong>${escapeHtml(matter.title)}</strong>
                <span class="badge">${escapeHtml(matter.status)}</span>
              </span>
              <span class="matter-list-meta">
                <span>${escapeHtml(matter.client_name || "No other party")}</span>
                <span>${escapeHtml(matter.jurisdiction || "Jurisdiction not set")}</span>
                <span>${escapeHtml(matter.matter_type || "General")}</span>
              </span>
              ${matter.summary ? `<span class="matter-list-summary">${escapeHtml(matter.summary)}</span>` : ""}
              <small>Updated ${formatDate(matter.updated_at)}</small>
            </button>
          `).join("")}</div>` : `<div class="empty-state">No matters yet. Create one for a lease, purchase, family document, work issue, inheritance question, or agreement.</div>`}
        </section>
        <form class="panel stack" data-form="matter">
          <h2>${selected ? "Update private matter" : "Create private matter"}</h2>
          <input type="hidden" name="id" value="${escapeHtml(selected?.id || "")}">
          <div class="field">
            <label for="matter-title">Matter title</label>
            <input class="input" id="matter-title" name="title" value="${escapeHtml(selected?.title || "")}" required>
          </div>
          <div class="grid two">
            <div class="field">
              <label for="client-name">Other person or party</label>
              <input class="input" id="client-name" name="clientName" value="${escapeHtml(selected?.client_name || "")}">
            </div>
            <div class="field">
              <label for="matter-type">Matter type</label>
              <input class="input" id="matter-type" name="matterType" value="${escapeHtml(selected?.matter_type || "Private issue")}">
            </div>
          </div>
          <div class="grid two">
            <div class="field">
              <label for="matter-jurisdiction">Jurisdiction</label>
              <input class="input" id="matter-jurisdiction" name="jurisdiction" value="${escapeHtml(selected?.jurisdiction || state.profile?.default_jurisdiction || "United States")}">
            </div>
            <div class="field">
              <label for="matter-status">Status</label>
              <select class="select" id="matter-status" name="status">
                ${["active", "waiting", "closed"].map((status) => `<option value="${status}" ${selected?.status === status ? "selected" : ""}>${status}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="field">
            <label for="matter-summary">Summary</label>
            <textarea class="textarea" id="matter-summary" name="summary">${escapeHtml(selected?.summary || "")}</textarea>
          </div>
          <button class="button primary" type="submit">${selected ? "Save matter" : "Create matter"}</button>
        </form>
      </div>
    </section>
  `;
}
