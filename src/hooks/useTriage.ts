import { useSyncExternalStore } from 'react'
import { safeGetItem, safeSetItem } from '../utils/safeStorage'

const STORAGE_KEY = 'jira-triage'

function getStoredTriage(): string[] {
  const stored = safeGetItem(STORAGE_KEY)
  if (!stored) return []
  try {
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

let currentTriage: string[] = getStoredTriage()
const listeners = new Set<() => void>()

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}

function getSnapshot(): string[] {
  return currentTriage
}

function setTriage(ids: string[]) {
  currentTriage = ids
  safeSetItem(STORAGE_KEY, JSON.stringify(ids))
  listeners.forEach((cb) => cb())
}

export function useTriage() {
  const triagedIds = useSyncExternalStore(subscribe, getSnapshot)

  function toggleTriage(ticketId: string) {
    if (currentTriage.includes(ticketId)) {
      setTriage(currentTriage.filter((id) => id !== ticketId))
    } else {
      setTriage([...currentTriage, ticketId])
    }
  }

  function isTriaged(ticketId: string) {
    return triagedIds.includes(ticketId)
  }

  return { triagedIds, toggleTriage, isTriaged }
}
