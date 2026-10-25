// Applies the persisted theme to <html data-theme="..."> as early as
// possible (called once from main.jsx, before React renders, so there's
// no flash of the wrong theme) and exposes helpers for the Settings page.
const KEY = "deresume_theme";

export function getStoredTheme() {
  return localStorage.getItem(KEY) === "dark" ? "dark" : "light";
}

export function applyTheme(theme) {
  const value = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", value);
  localStorage.setItem(KEY, value);
}

export function initTheme() {
  applyTheme(getStoredTheme());
}
