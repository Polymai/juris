import { escapeHtml } from "../lib/dom.js";
import { routes } from "../router.js";

const navRoutes = routes.filter((route) => !route.public);

function renderNotice(state) {
  if (state.error) {
    return `<div class="notice error" role="alert"><span>${escapeHtml(state.error)}</span><button class="button ghost" data-action="clear-message" type="button">Dismiss</button></div>`;
  }
  if (state.notice) {
    return `<div class="notice success" role="status"><span>${escapeHtml(state.notice)}</span><button class="button ghost" data-action="clear-message" type="button">Dismiss</button></div>`;
  }
  return "";
}

function navLink(route, activeRoute) {
  const active = route.id === activeRoute ? " active" : "";
  return `<a class="nav-link${active}" href="#${route.id}" data-route="${route.id}"><span class="motion-icon nav-icon icon-${route.icon}" aria-hidden="true"></span><span>${escapeHtml(route.label)}</span></a>`;
}

function renderNav(activeRoute) {
  let lastGroup = null;
  return navRoutes.map((route) => {
    const groupHeading = route.navGroup !== lastGroup
      ? `<span class="nav-group-label">${escapeHtml(route.navGroup)}</span>`
      : "";
    lastGroup = route.navGroup;
    return `${groupHeading}${navLink(route, activeRoute)}`;
  }).join("");
}

function themeButton(theme) {
  const isLight = theme === "light";
  return `<button class="theme-toggle" type="button" data-action="toggle-theme" aria-pressed="${isLight ? "true" : "false"}">Theme: ${isLight ? "Light" : "Dark"}</button>`;
}

function overlayModel(overlay) {
  if (!overlay) return null;
  if (typeof overlay === "object") {
    const percent = Number(overlay.percent);
    return {
      text: String(overlay.text || overlay.label || "Working..."),
      percent: Number.isFinite(percent) ? Math.max(0, Math.min(100, Math.round(percent))) : null
    };
  }
  return { text: String(overlay), percent: null };
}

function renderOverlay(overlayState) {
  const overlay = overlayModel(overlayState);
  if (!overlay) return "";
  const percent = overlay.percent;
  return `
    <div class="app-loader-overlay">
      <div class="app-loader" role="status" aria-busy="true">
        <div class="app-loader-top">
          <span class="app-loader-title"><span class="app-loader-dot" aria-hidden="true"></span>${escapeHtml(overlay.text)}</span>
          ${percent === null ? "" : `<strong class="app-loader-percent">${percent}%</strong>`}
        </div>
        ${percent === null ? "" : `<div class="meter app-loader-meter" aria-hidden="true"><span style="--value: ${percent}%"></span></div>`}
      </div>
    </div>
  `;
}

function publicHeader(state) {
  return `
    <header class="public-header">
      <div class="public-header-inner">
        <a class="brand-wordmark" href="#landing" data-route="landing">Juris</a>
        <div class="public-actions">
          <nav class="public-nav" aria-label="Public">
            <a href="#landing">Overview</a>
            <a href="#auth?mode=signup" data-route="auth" data-mode="signup">Start</a>
            <a href="#auth?mode=signin" data-route="auth" data-mode="signin">Sign in</a>
          </nav>
          ${themeButton(state.theme)}
        </div>
      </div>
    </header>
  `;
}

export function renderShell(state, content) {
  const routeId = state.route.id;
  const overlay = renderOverlay(state.overlay);

  if (!state.session || routeId === "landing" || routeId === "auth") {
    return `
      <div class="public-shell">
        ${publicHeader(state)}
        <main id="main">
          ${renderNotice(state)}
          ${content}
        </main>
        ${overlay}
      </div>
    `;
  }

  const planLabel = state.profile?.plan_key === "premium" ? "Juris Plus" : "Starter";
  const drawerClass = state.drawerOpen ? " drawer-open" : "";
  return `
    <div class="app-shell${drawerClass}">
      <aside class="sidebar" aria-label="Primary">
        <a class="brand-wordmark" href="#dashboard" data-route="dashboard">Juris</a>
        <nav class="sidebar-nav">${renderNav(routeId)}</nav>
        <div class="stack tight">
          <span class="badge">${escapeHtml(planLabel)}</span>
          <button class="button ghost" type="button" data-action="sign-out">Sign out</button>
        </div>
      </aside>
      <div class="app-main">
        <header class="app-topbar">
          <button class="icon-button mobile-menu-button" type="button" aria-label="Open navigation" aria-expanded="${state.drawerOpen ? "true" : "false"}" aria-controls="mobile-drawer" data-action="toggle-drawer">
            <span class="menu-lines" aria-hidden="true"></span>
          </button>
          <a class="wordmark" href="#dashboard" data-route="dashboard">Juris</a>
          <div class="topbar-meta">
            <span class="badge">${escapeHtml(state.profile?.default_jurisdiction || "Jurisdiction not set")}</span>
            ${themeButton(state.theme)}
          </div>
        </header>
        <div class="drawer-backdrop" data-action="close-drawer"></div>
        <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile navigation">
          <div class="split">
            <span class="wordmark">Juris</span>
            <button class="icon-button" type="button" aria-label="Close navigation" data-action="close-drawer">x</button>
          </div>
          <nav class="sidebar-nav">${renderNav(routeId)}</nav>
          <div class="stack tight">
            ${themeButton(state.theme)}
            <span class="badge">${escapeHtml(planLabel)}</span>
            <button class="button ghost" type="button" data-action="sign-out">Sign out</button>
          </div>
        </aside>
        <main id="main" class="route-wrap">
          ${renderNotice(state)}
          ${content}
        </main>
      </div>
      ${overlay}
    </div>
  `;
}
