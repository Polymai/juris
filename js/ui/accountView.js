import { escapeHtml } from "../lib/dom.js";

export function renderAccount(state) {
  return `
    <section>
      <div class="route-head">
        <div class="route-title">
          <div class="route-title-top"><span class="motion-icon icon-account" aria-hidden="true"></span><span class="eyebrow">Personal settings</span></div>
          <h1>Profile and preferences</h1>
          <p class="muted">Set the default jurisdiction, language, and tone Juris uses for your private matters.</p>
        </div>
      </div>
      <div class="grid two">
        <form class="panel stack" data-form="account">
          <h2>Profile</h2>
          <div class="field">
            <label for="account-name">Full name</label>
            <input class="input" id="account-name" name="fullName" value="${escapeHtml(state.profile?.full_name || "")}" required>
          </div>
          <div class="field">
            <label for="account-jurisdiction">Default jurisdiction</label>
            <input class="input" id="account-jurisdiction" name="defaultJurisdiction" value="${escapeHtml(state.profile?.default_jurisdiction || "United States")}" required>
          </div>
          <div class="grid two">
            <div class="field">
              <label for="output-language">Draft language</label>
              <input class="input" id="output-language" name="outputLanguage" value="${escapeHtml(state.preferences?.output_language || "English")}">
            </div>
            <div class="field">
              <label for="account-tone">Default tone</label>
              <select class="select" id="account-tone" name="tone">
                ${[
                  ["plain_english", "Plain English"],
                  ["balanced", "Balanced"],
                  ["formal", "Formal"]
                ].map(([value, label]) => `<option value="${value}" ${state.preferences?.tone === value ? "selected" : ""}>${label}</option>`).join("")}
              </select>
            </div>
          </div>
          <label class="cluster">
            <input type="checkbox" name="legalDisclaimerAck" value="true" ${state.profile?.legal_disclaimer_ack ? "checked" : ""} required>
            <span>I understand Juris is not a law firm and does not replace attorney advice.</span>
          </label>
          <label class="cluster">
            <input type="checkbox" name="emailUpdates" value="true" ${state.preferences?.email_updates ? "checked" : ""}>
            <span>Send important account and document notifications.</span>
          </label>
          <button class="button primary" type="submit">Save account</button>
        </form>
        <section class="panel stack">
          <h2>Legal safety</h2>
          <p class="muted">${escapeHtml(window.__DATA__?.legalDisclaimer || "")}</p>
          <div class="notice">
            <span>Important filings, disputes, deadlines, and major decisions should be reviewed by a qualified lawyer.</span>
          </div>
          <h2>Payment setup</h2>
          <p class="muted">Manage paid access and account payment setup here when provider provisioning is ready.</p>
          <button class="button secondary" type="button" data-action="connect-onboarding">Open payout setup</button>
        </section>
      </div>
    </section>
  `;
}
