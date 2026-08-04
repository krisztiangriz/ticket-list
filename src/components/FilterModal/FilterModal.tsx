import { useState, useEffect } from 'react'
import { Modal } from '../Modal/Modal'
import type { Filters } from '../../types'
import styles from './FilterModal.module.css'

interface FilterModalProps {
  open: boolean
  onClose: () => void
  filters: Filters
  onConfirm: (filters: Filters) => void
  availableStatuses: string[]
}

export function FilterModal({ open, onClose, filters, onConfirm, availableStatuses }: FilterModalProps) {
  const [draft, setDraft] = useState<Filters>(filters)

  useEffect(() => {
    if (open) setDraft(filters)
  }, [open, filters])

  function handleConfirm() {
    onConfirm(draft)
    onClose()
  }

  function handleClearAll() {
    setDraft({ hideTriaged: false, selectedStatuses: [] })
  }

  function toggleStatus(status: string) {
    setDraft((prev) => ({
      ...prev,
      selectedStatuses: prev.selectedStatuses.includes(status)
        ? prev.selectedStatuses.filter((s) => s !== status)
        : [...prev.selectedStatuses, status],
    }))
  }

  return (
    <Modal
      title="Filters"
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      footerLeft={
        <button className={styles.clearButton} onClick={handleClearAll}>
          Clear All Filters
        </button>
      }
    >
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Triage</h3>
        <button
          className={styles.checkboxRow}
          onClick={() => setDraft((prev) => ({ ...prev, hideTriaged: !prev.hideTriaged }))}
          role="checkbox"
          aria-checked={draft.hideTriaged}
          tabIndex={0}
        >
          <div className={styles.checkbox} data-checked={draft.hideTriaged} />
          <span className={styles.checkboxLabel}>Hide triaged tickets</span>
        </button>
      </div>

      {availableStatuses.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Status</h3>
          {availableStatuses.map((status) => (
            <button
              key={status}
              className={styles.checkboxRow}
              onClick={() => toggleStatus(status)}
              role="checkbox"
              aria-checked={draft.selectedStatuses.includes(status)}
              tabIndex={0}
            >
              <div className={styles.checkbox} data-checked={draft.selectedStatuses.includes(status)} />
              <span className={styles.checkboxLabel}>{status}</span>
            </button>
          ))}
        </div>
      )}
    </Modal>
  )
}
