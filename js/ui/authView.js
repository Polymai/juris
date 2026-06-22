import { escapeHtml } from "../lib/dom.js";

export function renderAuth(state) {
  const mode = state.authMode === "signup" ? "signup" : "signin";
  if (state.session && state.needsProfile) {
    return `
      <section class="auth-page">
        <div class="page-inner auth-layout">
          <div class="auth-copy">
            <span class="eyebrow">Complete Juris access</span>
            <h1>Finish your Juris profile.</h1>
            <p class="muted">Your sign-in is active. Add the app-specific profile details Juris needs before opening private matters.</p>
          </div>
          <form class="form-shell stack" data-form="complete-profile">
            <div class="field">
              <label for="profile-full-name">Full name</label>
              <input class="input" id="profile-full-name" name="fullName" autocomplete="name" required>
            </div>
            <div class="field">
              <label for="profile-jurisdiction">Default jurisdiction</label>
              <input class="input" id="profile-jurisdiction" name="defaultJurisdiction" value="United States" required>
            </div>
            <label class="cluster">
              <input type="checkbox" name="legalDisclaimerAck" value="true" required>
              <span>I understand Juris is not a law firm and does not replace attorney advice.</span>
            </label>
            <button class="button primary" type="submit">Open Juris</button>
          </form>
        </div>
      </section>
    `;
  }

  return `
    <section class="auth-page">
      <div class="page-inner auth-layout">
        <div class="auth-copy">
          <span class="eyebrow">${mode === "signup" ? "Create workspace" : "Welcome back"}</span>
          <h1>${mode === "signup" ? "Start your private legal workspace." : "Sign in to continue your matters."}</h1>
          <p class="muted">Juris keeps assistant answers, reviews, documents, and agreement drafts organized under your account.</p>
        </div>
        <form class="form-shell stack" data-form="auth">
          <input type="hidden" name="mode" value="${escapeHtml(mode)}">
          ${mode === "signup" ? `
            <div class="field">
              <label for="full-name">Full name</label>
              <input class="input" id="full-name" name="fullName" autocomplete="name" required>
            </div>
          ` : ""}
          <div class="field">
            <label for="auth-email">Email</label>
            <input class="input" id="auth-email" name="email" type="email" autocomplete="email" required>
          </div>
          <div class="field">
            <label for="auth-password">Password</label>
            <input class="input" id="auth-password" name="password" type="password" autocomplete="${mode === "signup" ? "new-password" : "current-password"}" minlength="6" required>
          </div>
          ${mode === "signup" ? `
            <div class="field">
              <label for="default-jurisdiction">Default jurisdiction</label>
              <select class="select" id="default-jurisdiction" name="defaultJurisdiction">
                ${(window.__DATA__?.defaultJurisdictions || ["United States"]).map((item) => `<option>${escapeHtml(item)}</option>`).join("")}
              </select>
            </div>
            <label class="cluster">
              <input type="checkbox" name="legalDisclaimerAck" value="true" required>
              <span>I understand Juris is not a law firm and does not replace attorney advice.</span>
            </label>
          ` : ""}
          <button class="button primary" type="submit">${mode === "signup" ? "Create account" : "Sign in"}</button>
          <p class="trust-note">Sign-in is handled securely by Supabase. If you have used another service from the same provider, the same account may work here.</p>
          <button class="button ghost" type="button" data-action="auth-mode" data-mode="${mode === "signup" ? "signin" : "signup"}">
            ${mode === "signup" ? "I already have an account" : "Create a Juris account"}
          </button>
        </form>
      </div>
    </section>
  `;
}
