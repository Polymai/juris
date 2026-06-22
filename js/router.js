export const routes = [
  { id: "landing", label: "Home", title: "Juris", public: true },
  { id: "auth", label: "Sign in", title: "Access Juris", public: true },
  { id: "dashboard", label: "Dashboard", title: "Dashboard", icon: "dashboard", navGroup: "Workspace" },
  { id: "guide", label: "Guide", title: "Guide", icon: "guide", navGroup: "Workspace" },
  { id: "chat", label: "Assistant", title: "Assistant", icon: "chat", navGroup: "Workspace" },
  { id: "reviews", label: "Reviews", title: "Reviews", icon: "review", navGroup: "Workspace" },
  { id: "company-check", label: "Company check", title: "Company check", icon: "company", navGroup: "Workspace" },
  { id: "generator", label: "Generator", title: "Generator", icon: "draft", navGroup: "Workspace" },
  { id: "matters", label: "Matters", title: "Matters", icon: "matter", navGroup: "Workspace" },
  { id: "billing", label: "Billing", title: "Billing", icon: "billing", navGroup: "Account" },
  { id: "account", label: "Account", title: "Account", icon: "account", navGroup: "Account" }
];

const routeIds = new Set(routes.map((route) => route.id));

export function parseHash(hash = window.location.hash) {
  const clean = String(hash || "").replace(/^#\/?/, "");
  const [path, query = ""] = clean.split("?");
  const id = routeIds.has(path) ? path : "landing";
  return { id, params: Object.fromEntries(new URLSearchParams(query).entries()) };
}

export function navigate(id, params = {}) {
  const routeId = routeIds.has(id) ? id : "landing";
  const search = new URLSearchParams(params);
  const suffix = search.toString() ? `?${search}` : "";
  window.location.hash = `#${routeId}${suffix}`;
}

export function startRouter(onRoute) {
  const sync = () => onRoute(parseHash());
  window.addEventListener("hashchange", sync);
  sync();
  return () => window.removeEventListener("hashchange", sync);
}

export function titleForRoute(id) {
  return routes.find((route) => route.id === id)?.title || "Juris";
}
