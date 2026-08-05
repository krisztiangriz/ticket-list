import { useSyncExternalStore } from 'react'
import { safeGetItem, safeSetItem } from '../utils/safeStorage'
import type { JiraTicket, TicketUpdateMap } from '../types'

const STORAGE_KEY = 'jira-ticket-updates'

function getStoredMap(): TicketUpdateMap {
  const stored = safeGetItem(STORAGE_KEY)
  if (!stored) return {}
  try {
    const parsed = JSON.parse(stored)
    return typeof parsed === 'object' && parsed !== null ? parsed : {}
  } catch {
    return {}
  }
}

let currentMap: TicketUpdateMap = getStoredMap()
const listeners = new Set<() => void>()

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}

function getSnapshot(): TicketUpdateMap {
  return currentMap
}

function persist(map: TicketUpdateMap) {
  currentMap = map
  safeSetItem(STORAGE_KEY, JSON.stringify(map))
  listeners.forEach((cb) => cb())
}

function processTickets(tickets: JiraTicket[]) {
  let changed = false
  const next = { ...currentMap }

  for (const ticket of tickets) {
    const entry = next[ticket.id]
    if (!entry) {
      next[ticket.id] = {
        lastPolled: { title: ticket.title, status: ticket.status },
        updateCount: 1,
      }
      changed = true
    } else {
      let diff = 0
      if (entry.lastPolled.title !== ticket.title) diff++
      if (entry.lastPolled.status !== ticket.status) diff++
      if (diff > 0) {
        next[ticket.id] = {
          lastPolled: { title: ticket.title, status: ticket.status },
          updateCount: entry.updateCount + diff,
        }
        changed = true
      }
    }
  }

  if (changed) {
    persist(next)
  }
}

function markSeen(ticketId: string) {
  const entry = currentMap[ticketId]
  if (!entry || entry.updateCount === 0) return
  persist({
    ...currentMap,
    [ticketId]: { ...entry, updateCount: 0 },
  })
}

function cleanupEntries(currentTicketIds: string[]) {
  const idSet = new Set(currentTicketIds)
  const keys = Object.keys(currentMap)
  const toRemove = keys.filter((k) => !idSet.has(k))
  if (toRemove.length === 0) return
  const next = { ...currentMap }
  for (const key of toRemove) {
    delete next[key]
  }
  persist(next)
}

export function useTicketUpdates() {
  const map = useSyncExternalStore(subscribe, getSnapshot)

  function getUpdateCount(ticketId: string): number {
    return map[ticketId]?.updateCount ?? 0
  }

  return { getUpdateCount, processTickets, markSeen, cleanupEntries }
}
