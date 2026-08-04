import type { JiraTicket } from '../types'

interface JiraSearchResponse {
  issues: Array<{
    id: string
    key: string
    fields: {
      summary: string
      status: { name: string }
      comment: { total: number }
    }
  }>
}

export async function fetchTickets(jql: string, instance: string): Promise<JiraTicket[]> {
  const params = new URLSearchParams({
    jql,
    fields: 'summary,status,comment',
    maxResults: '100',
  })

  const response = await fetch(`/api/jira/rest/api/2/search?${params}`)

  if (!response.ok) {
    throw new Error(`Jira API error: ${response.status} ${response.statusText}`)
  }

  const data: JiraSearchResponse = await response.json()

  const raw = instance.startsWith('http') ? instance : `https://${instance}`
  const baseUrl = raw.replace(/\/+$/, '')

  return data.issues.map((issue) => ({
    id: issue.id,
    key: issue.key,
    title: issue.fields.summary,
    status: issue.fields.status.name,
    commentCount: issue.fields.comment.total,
    url: `${baseUrl}/browse/${issue.key}`,
  }))
}
