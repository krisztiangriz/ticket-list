import { useState, useMemo, useCallback, useEffect } from 'react'
import { Header } from './components/Header/Header'
import { TicketList } from './components/TicketList/TicketList'
import { FilterModal } from './components/FilterModal/FilterModal'
import { SettingsModal } from './components/SettingsModal/SettingsModal'
import { ToastContainer } from './components/Toast/Toast'
import { useTickets } from './hooks/useTickets'
import { useSettings } from './hooks/useSettings'
import { useFilters } from './hooks/useFilters'
import { useTriage } from './hooks/useTriage'
import { useToast } from './hooks/useToast'
import { useStickyScroll } from './hooks/useStickyScroll'
import { useTicketUpdates } from './hooks/useTicketUpdates'
import layout from './styles/layout.module.css'

export function App() {
  const { tickets, loading, error } = useTickets()
  const { settings, setSettings } = useSettings()
  const { filters, setFilters, activeFilterCount } = useFilters()
  const { triagedIds } = useTriage()
  const { toasts } = useToast()
  const { sentinelRef, isScrolled } = useStickyScroll()
  const { processTickets, cleanupEntries } = useTicketUpdates()

  useEffect(() => {
    if (tickets.length > 0) {
      processTickets(tickets)
      cleanupEntries(tickets.map((t) => t.id))
    }
  }, [tickets])

  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query)
  }, [])

  const handleSearchClose = useCallback((open: boolean) => {
    setSearchOpen(open)
    if (!open) setSearchQuery('')
  }, [])

  const availableStatuses = useMemo(() => {
    const statuses = new Set(tickets.map((t) => t.status))
    return Array.from(statuses).sort()
  }, [tickets])

  const filteredTickets = useMemo(() => {
    let result = tickets

    if (filters.hideTriaged) {
      result = result.filter((t) => !triagedIds.includes(t.id))
    }

    if (filters.selectedStatuses.length > 0) {
      result = result.filter((t) => filters.selectedStatuses.includes(t.status))
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (t) => t.title.toLowerCase().includes(q) || t.key.toLowerCase().includes(q)
      )
    }

    return result
  }, [tickets, filters, triagedIds, searchQuery])

  return (
    <div className={layout.page}>
      <div className={layout.content}>
        <div ref={sentinelRef} />
        <div className={isScrolled ? layout.stickyHeaderScrolled : layout.stickyHeader}>
          <Header
            searchOpen={searchOpen}
            setSearchOpen={handleSearchClose}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            onFilterOpen={() => setFilterOpen(true)}
            onSettingsOpen={() => setSettingsOpen(true)}
            activeFilterCount={activeFilterCount}
          />
        </div>

        <TicketList tickets={filteredTickets} loading={loading} error={error} />
      </div>

      <FilterModal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={filters}
        onConfirm={setFilters}
        availableStatuses={availableStatuses}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onConfirm={setSettings}
      />

      <ToastContainer toasts={toasts} />
    </div>
  )
}
