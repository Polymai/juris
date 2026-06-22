import { escapeHtml, formatDate, truncate } from "../lib/dom.js";

export function renderGenerator(state) {
  const latest = state.data.agreements[0];
  return `
    <section>
      <div class="route-head">
        <div class="route-title">
          <div class="route-title-top"><span class="motion-icon icon-draft" aria-hidden="true"></span><span class="eyebrow">Private draft helper</span></div>
          <h1>Draft from your facts</h1>
          <p class="muted">Create a plain first draft for a private matter, then review it carefully before using it.</p>
        </div>
      </div>
      <div class="grid two">
        <form class="panel stack" data-form="agreement">
          <div class="grid two">
            <div class="field">
              <label for="agreement-title">Draft title</label>
              <input class="input" id="agreement-title" name="title" required placeholder="Rental addendum draft">
            </div>
            <div class="field">
              <label for="agreement-type">Agreement type</label>
              <select class="select" id="agreement-type" name="agreementType">
                <option>Lease addendum</option>
                <option>Private loan note</option>
                <option>Purchase agreement note</option>
                <option>Cohabitation outline</option>
                <option>Settlement outline</option>
              </select>
            </div>
          </div>
          <div class="grid two">
            <div class="field">
              <label for="agreement-matter">Matter</label>
              <select class="select" id="agreement-matter" name="matterId">
                <option value="">No linked private matter</option>
                ${state.data.matters.map((matter) => `<option value="${escapeHtml(matter.id)}">${escapeHtml(matter.title)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="agreement-jurisdiction">Jurisdiction</label>
              <input class="input" id="agreement-jurisdiction" name="jurisdiction" value="${escapeHtml(state.profile?.default_jurisdiction || "United States")}">
            </div>
          </div>
          <div class="grid two">
            <div class="field">
              <label for="agreement-language">Draft language</label>
              <input class="input" id="agreement-language" name="language" value="${escapeHtml(state.preferences?.output_language || "English")}">
            </div>
            <div class="field">
              <label for="agreement-tone">Tone</label>
              <select class="select" id="agreement-tone" name="tone">
                <option value="plain_english">Plain English</option>
                <option value="formal">Formal</option>
                <option value="balanced">Balanced</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="agreement-parties">People or parties</label>
            <textarea class="textarea" id="agreement-parties" name="parties" required placeholder="List each person or party, role, address if relevant, and who should sign."></textarea>
          </div>
          <div class="field">
            <label for="agreement-terms">Key facts and terms</label>
            <textarea class="textarea" id="agreement-terms" name="terms" required placeholder="Dates, payment, property, obligations, deadlines, cancellation, documents, and anything you are unsure about."></textarea>
          </div>
          <button class="button primary" type="submit">Create draft</button>
        </form>
        <section class="panel stack">
          <div class="split">
            <h2>Latest private draft</h2>
            ${latest ? `<span class="badge">${escapeHtml(latest.status || "draft")}</span>` : ""}
          </div>
          ${latest ? `
            <article class="draft-output stack">
              <h3>${escapeHtml(latest.title)}</h3>
              <p>${escapeHtml(latest.draft || "")}</p>
            </article>
          ` : `<p class="muted compact-empty">Drafts will appear here after Juris saves the first one.</p>`}
        </section>
      </div>
      <section class="panel stack" style="margin-top: var(--space-6);">
        <h2>Saved drafts</h2>
        ${state.data.agreements.length ? `<div class="list">${state.data.agreements.map((draft) => `
          <article class="list-item">
            <div class="split"><strong>${escapeHtml(draft.title)}</strong><span class="badge">${escapeHtml(draft.agreement_type || "Agreement")}</span></div>
            <p class="muted">${escapeHtml(truncate(draft.draft, 180))}</p>
            <small>${formatDate(draft.updated_at || draft.created_at)}</small>
          </article>
        `).join("")}</div>` : `<p class="muted compact-empty">No saved drafts yet.</p>`}
      </section>
    </section>
  `;
}
