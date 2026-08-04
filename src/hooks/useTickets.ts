import { useCallback, useEffect, useState } from 'react'
import { fetchTickets } from '../api/jira'
import { useSettings } from './useSettings'
import type { JiraTicket } from '../types'

export function useTickets() {
  const { settings } = useSettings()
  const [tickets, setTickets] = useState<JiraTicket[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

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

  useEffect(() => {
    refetch()
  }, [refetch])

  return { tickets, loading, error, refetch }
}
