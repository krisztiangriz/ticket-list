import { CopyIcon, ExternalLinkIcon, TriageIcon } from '../Icons/Icons'
import { useToast } from '../../hooks/useToast'
import { useTriage } from '../../hooks/useTriage'
import { useTicketUpdates } from '../../hooks/useTicketUpdates'
import type { JiraTicket } from '../../types'
import styles from './TicketRow.module.css'

interface TicketRowProps {
  ticket: JiraTicket
}

export function TicketRow({ ticket }: TicketRowProps) {
  const { show } = useToast()
  const { isTriaged, toggleTriage } = useTriage()
  const { getUpdateCount, markSeen } = useTicketUpdates()
  const triaged = isTriaged(ticket.id)
  const updateCount = getUpdateCount(ticket.id)

  function handleCopy() {
    const digits = ticket.key.replace(/^.+-/, '')
    navigator.clipboard.writeText(digits)
    show('Ticket number copied')
  }

  function handleOpen() {
    markSeen(ticket.id)
    window.open(ticket.url, '_blank', 'noopener')
  }

  return (
    <div className={`${styles.row} ${triaged ? styles.triaged : ''}`} onClick={handleOpen} style={{ cursor: 'pointer' }}>
      <div className={styles.content}>
        <div className={styles.title}>{ticket.title}</div>
        <div className={styles.meta}>
          <span>{ticket.key}</span>
          <span className={styles.separator}>|</span>
          <span>{ticket.status}</span>
          {updateCount > 0 && (
            <>
              <span className={styles.separator}>|</span>
              <span className={styles.updateCount}>{updateCount} update{updateCount !== 1 ? 's' : ''}</span>
            </>
          )}
          {triaged && (
            <>
              <span className={styles.separator}>|</span>
              <span className={styles.triageLabel}>Complete</span>
            </>
          )}
        </div>
      </div>
      <div className={styles.actions} onClick={(e) => e.stopPropagation()}>
        <button className={styles.actionButton} onClick={() => toggleTriage(ticket.id)} aria-label={triaged ? 'Mark as incomplete' : 'Mark as complete'} title={triaged ? 'Mark as incomplete' : 'Mark as complete'}>
          <TriageIcon />
        </button>
        <button className={styles.actionButton} onClick={handleCopy} aria-label="Copy ticket number" title="Copy ticket number">
          <CopyIcon />
        </button>
        <button className={styles.actionButton} onClick={handleOpen} aria-label="Open in Jira" title="Open in Jira">
          <ExternalLinkIcon />
        </button>
      </div>
    </div>
  )
}
