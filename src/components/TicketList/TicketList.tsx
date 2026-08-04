import { TicketRow } from '../TicketRow/TicketRow'
import type { JiraTicket } from '../../types'
import styles from './TicketList.module.css'

interface TicketListProps {
  tickets: JiraTicket[]
  loading: boolean
  error: string | null
}

export function TicketList({ tickets, loading, error }: TicketListProps) {
  if (loading) {
    return <div className={styles.empty}>Loading tickets...</div>
  }

  if (error) {
    return <div className={styles.empty}>{error}</div>
  }

  if (tickets.length === 0) {
    return <div className={styles.empty}>No tickets found</div>
  }

  return (
    <div className={styles.list}>
      {tickets.map((ticket) => (
        <TicketRow key={ticket.id} ticket={ticket} />
      ))}
    </div>
  )
}
