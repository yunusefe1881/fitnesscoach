/**
 * Colour theme preference: 'system' (default), 'light' or 'dark'.
 * Stored outside the app's `fitcoach:` data keys so resetting demo data keeps it.
 * index.html applies the same rule before first paint to avoid a flash.
 */
const KEY = 'fitcoach-theme';
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

export function getThemePreference() {
  const saved = localStorage.getItem(KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
}

function applyTheme() {
  const preference = getThemePreference();
  const dark = preference === 'dark' || (preference === 'system' && darkQuery.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1e2622' : '#ffffff');
}

export function setThemePreference(preference) {
  if (preference === 'system') localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, preference);
  applyTheme();
}

export function initTheme() {
  applyTheme();
  darkQuery.addEventListener('change', applyTheme);
}
