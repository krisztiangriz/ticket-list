export interface JiraTicket {
  id: string
  key: string
  title: string
  status: string
  commentCount: number
  url: string
}

export interface JiraSettings {
  instance: string
  user: string
  query: string
}

export interface Filters {
  hideTriaged: boolean
  selectedStatuses: string[]
}
