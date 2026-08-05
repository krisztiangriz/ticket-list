import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchTickets } from '../api/jira'
import { useSettings } from './useSettings'
import type { JiraTicket } from '../types'

const POLL_INTERVAL = 900_000

export function useTickets() {
  const { settings } = useSettings()
  const [tickets, setTickets] = useState<JiraTicket[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const refetch = useCallback(async () => {
    if (!settings.query) return
    setLoading(true)
    setError(null)
    try {
      const data = await fetchTickets(settings.query, settings.instance)
      setTickets(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tickets')
    } finally {
      setLoading(false)
    }
  }, [settings.query, settings.instance])

  const silentRefetch = useCallback(async () => {
    if (!settings.query) return
    try {
      const data = await fetchTickets(settings.query, settings.instance)
      setTickets(data)
    } catch {
      // Silent poll — don't surface errors
    }
  }, [settings.query, settings.instance])

  useEffect(() => {
    refetch()

    intervalRef.current = setInterval(silentRefetch, POLL_INTERVAL)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [refetch, silentRefetch])

  return { tickets, loading, error, refetch }
}
