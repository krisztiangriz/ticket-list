export interface JiraTicket {
  id: string
  key: string
  title: string
  status: string
  url: string
}

export interface TicketUpdateEntry {
  lastPolled: { title: string; status: string }
  updateCount: number
}

export type TicketUpdateMap = Record<string, TicketUpdateEntry>

export interface JiraSettings {
  instance: string
  user: string
  query: string
}

export interface Filters {
  hideTriaged: boolean
  selectedStatuses: string[]
}
