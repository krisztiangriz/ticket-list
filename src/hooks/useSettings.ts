import { useSyncExternalStore } from 'react'
import { safeGetItem, safeSetItem } from '../utils/safeStorage'
import type { JiraSettings } from '../types'

const STORAGE_KEY = 'jira-settings'

const DEFAULT_SETTINGS: JiraSettings = {
  instance: '',
  user: '',
  query: '(text ~ "") ORDER BY updated Desc',
}

function getStoredSettings(): JiraSettings {
  const stored = safeGetItem(STORAGE_KEY)
  if (!stored) return DEFAULT_SETTINGS
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

let currentSettings: JiraSettings = getStoredSettings()
const listeners = new Set<() => void>()

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}

function getSnapshot(): JiraSettings {
  return currentSettings
}

function setSettings(settings: JiraSettings) {
  currentSettings = settings
  safeSetItem(STORAGE_KEY, JSON.stringify(settings))
  listeners.forEach((cb) => cb())
}

export function useSettings() {
  const settings = useSyncExternalStore(subscribe, getSnapshot)
  return { settings, setSettings }
}
