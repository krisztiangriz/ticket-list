import { useSyncExternalStore } from 'react'
import { safeGetItem, safeSetItem } from '../utils/safeStorage'
import type { Filters } from '../types'

const STORAGE_KEY = 'jira-filters'

const DEFAULT_FILTERS: Filters = {
  hideTriaged: false,
  selectedStatuses: [],
}

function getStoredFilters(): Filters {
  const stored = safeGetItem(STORAGE_KEY)
  if (!stored) return DEFAULT_FILTERS
  try {
    return { ...DEFAULT_FILTERS, ...JSON.parse(stored) }
  } catch {
    return DEFAULT_FILTERS
  }
}

let currentFilters: Filters = getStoredFilters()
const listeners = new Set<() => void>()

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}

function getSnapshot(): Filters {
  return currentFilters
}

function setFilters(filters: Filters) {
  currentFilters = filters
  safeSetItem(STORAGE_KEY, JSON.stringify(filters))
  listeners.forEach((cb) => cb())
}

export function useFilters() {
  const filters = useSyncExternalStore(subscribe, getSnapshot)
  const activeFilterCount = (filters.hideTriaged ? 1 : 0) + filters.selectedStatuses.length
  return { filters, setFilters, activeFilterCount }
}
