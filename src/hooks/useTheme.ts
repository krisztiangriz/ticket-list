import { useSyncExternalStore } from 'react'
import { safeGetItem, safeSetItem } from '../utils/safeStorage'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  const meta = document.getElementById('theme-color') as HTMLMetaElement | null
  if (meta) meta.content = theme === 'dark' ? '#1A1D23' : '#FFFFFF'
}

function getStoredTheme(): Theme {
  const stored = safeGetItem(STORAGE_KEY)
  return stored === 'dark' ? 'dark' : 'light'
}

let currentTheme: Theme = getStoredTheme()
const listeners = new Set<() => void>()

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}

function getSnapshot(): Theme {
  return currentTheme
}

function setTheme(theme: Theme) {
  currentTheme = theme
  safeSetItem(STORAGE_KEY, theme)
  applyTheme(theme)
  listeners.forEach((cb) => cb())
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot)
  return { theme, setTheme }
}

export function initializeTheme() {
  const theme = getStoredTheme()
  currentTheme = theme
  applyTheme(theme)
}
