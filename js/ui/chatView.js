import { escapeHtml, formatDate, safeJson } from "../lib/dom.js";

function matterOptions(matters, selected = "") {
  return `<option value="">No linked matter</option>${matters.map((matter) => `<option value="${escapeHtml(matter.id)}" ${matter.id === selected ? "selected" : ""}>${escapeHtml(matter.title)}</option>`).join("")}`;
}

function citations(message) {
  const items = safeJson(message.citations, []);
  if (!items?.length) return "";
  return `<div class="citation-list">${items.map((item) => `<span>${escapeHtml(item.label || item.title || item)}</span>`).join("")}</div>`;
}

export function renderChat(state) {
  const active = state.data.conversations.find((item) => item.id === state.activeConversationId);
  return `
    <section>
      <div class="route-head">
        <div class="route-title">
          <div class="route-title-top"><span class="motion-icon icon-chat" aria-hidden="true"></span><span class="eyebrow">Personal assistant</span></div>
          <h1>Ask Juris</h1>
          <p class="muted">Ask in your own words. Add the jurisdiction and save important answers to the private matter.</p>
        </div>
        <button class="button secondary" type="button" data-action="new-chat">New conversation</button>
      </div>
      <div class="grid two">
        <aside class="panel stack">
          <h2>Conversations</h2>
          ${state.data.conversations.length ? `<div class="list">${state.data.conversations.map((conversation) => `
            <button class="list-item interactive" type="button" data-action="open-conversation" data-id="${escapeHtml(conversation.id)}">
              <strong>${escapeHtml(conversation.title)}</strong>
              <span class="history-meta">
                <span>${escapeHtml(conversation.jurisdiction || "Jurisdiction not set")}</span>
                <span>${formatDate(conversation.updated_at)}</span>
              </span>
            </button>
          `).join("")}</div>` : `<div class="empty-state">No conversations yet. Ask the first question about a document, agreement, housing issue, family matter, work situation, or purchase.</div>`}
        </aside>
        <section class="panel stack">
          <div class="split">
            <h2>${escapeHtml(active?.title || "New question")}</h2>
            <span class="badge">${escapeHtml(active?.jurisdiction || state.profile?.default_jurisdiction || "United States")}</span>
          </div>
          <div class="message-list" aria-live="polite">
            ${state.data.messages.length ? state.data.messages.map((message) => `
              <article class="message ${escapeHtml(message.role)}">
                <strong>${message.role === "user" ? "You" : "Juris"}</strong>
                <p>${escapeHtml(message.content)}</p>
                ${citations(message)}
              </article>
            `).join("") : `<div class="empty-state">Ask a focused question. Juris will save the answer and any useful references here.</div>`}
          </div>
          <form class="stack" data-form="chat">
            <input type="hidden" name="conversationId" value="${escapeHtml(state.activeConversationId || "")}">
            <div class="grid two">
              <div class="field">
                <label for="chat-matter">Matter</label>
                <select class="select" id="chat-matter" name="matterId">${matterOptions(state.data.matters, active?.matter_id || "")}</select>
              </div>
              <div class="field">
                <label for="chat-jurisdiction">Jurisdiction</label>
                <input class="input" id="chat-jurisdiction" name="jurisdiction" value="${escapeHtml(active?.jurisdiction || state.profile?.default_jurisdiction || "United States")}">
              </div>
            </div>
            <div class="field">
              <label for="chat-message">Question</label>
              <textarea class="textarea" id="chat-message" name="message" required placeholder="Example: What should I check before signing this rental agreement?"></textarea>
            </div>
            <button class="button primary" type="submit">Ask Juris</button>
          </form>
        </section>
      </div>
    </section>
  `;
}
