const themeStorageKey = `${window.__DATA__?.storagePrefix || "polymai:app697:"}theme`;

export function normalizeTheme(value) {
  return value === "dark" ? "dark" : "light";
}

export function loadTheme() {
  try {
    return normalizeTheme(window.localStorage.getItem(themeStorageKey));
  } catch {
    return "light";
  }
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = normalizeTheme(theme);
}

export function saveTheme(theme) {
  try {
    window.localStorage.setItem(themeStorageKey, normalizeTheme(theme));
  } catch {
    // Theme still applies for this session when storage is unavailable.
  }
}
