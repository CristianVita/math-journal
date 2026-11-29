// Light or dark interface. The choice is a setting of this computer, not the user's data: it stays in localStorage
// (not in LOCAL_KEYS, so a backup restored elsewhere does not change it). Without a choice, the system's colours decide.
export type Theme = 'light' | 'dark'
const KEY = 'math-journal:theme'

function saved(): Theme | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}

export function currentTheme(): Theme {
  return saved() ?? (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
}

export function applyTheme(t: Theme = currentTheme()) {
  document.documentElement.dataset.theme = t
}

export function setTheme(t: Theme) {
  try { localStorage.setItem(KEY, t) } catch { /* the choice lasts until the window closes */ }
  applyTheme(t)
}

/** Another window of the app changed the theme: follow it. */
export function followTheme(onChange: (t: Theme) => void) {
  const h = (e: StorageEvent) => {
    if (e.key !== KEY) return
    applyTheme()
    onChange(currentTheme())
  }
  window.addEventListener('storage', h)
  return () => window.removeEventListener('storage', h)
}
