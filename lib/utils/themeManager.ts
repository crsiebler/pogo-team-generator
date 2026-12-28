export type Theme = 'light' | 'dark';

/** Shared key used by the pre-paint script and the toggle. */
export const THEME_KEY = 'pogo-theme';

function getSavedTheme(): Theme | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
}

function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function getCurrentTheme(): Theme {
  return getSavedTheme() ?? getSystemTheme();
}

function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

function saveTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // The current document still reflects the user's choice.
  }
}

export function toggleTheme(): void {
  if (typeof document === 'undefined') return;
  const newTheme = document.documentElement.classList.contains('dark')
    ? 'light'
    : 'dark';
  applyTheme(newTheme);
  saveTheme(newTheme);
}

export function getTheme(): Theme {
  return getCurrentTheme();
}

export function initTheme(): void {
  applyTheme(getCurrentTheme());
}
