import { useState, useEffect } from 'react'
import { Modal } from '../Modal/Modal'
import { useTheme, type Theme } from '../../hooks/useTheme'
import type { JiraSettings } from '../../types'
import styles from './SettingsModal.module.css'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
  settings: JiraSettings
  onConfirm: (settings: JiraSettings) => void
}

export function SettingsModal({ open, onClose, settings, onConfirm }: SettingsModalProps) {
  const { theme, setTheme } = useTheme()
  const [draft, setDraft] = useState<JiraSettings>(settings)
  const [draftTheme, setDraftTheme] = useState<Theme>(theme)

  useEffect(() => {
    if (open) {
      setDraft(settings)
      setDraftTheme(theme)
    }
  }, [open, settings, theme])

  function handleConfirm() {
    onConfirm(draft)
    setTheme(draftTheme)
    onClose()
  }

  return (
    <Modal
      title="Settings"
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
    >
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Theme</h3>
        <div className={styles.radioGroup} role="radiogroup" aria-label="Theme">
          <button
            className={styles.radioOption}
            onClick={() => setDraftTheme('light')}
            role="radio"
            aria-checked={draftTheme === 'light'}
            tabIndex={draftTheme === 'light' ? 0 : -1}
          >
            <div className={styles.radioCircle} data-checked={draftTheme === 'light'} />
            Light
          </button>
          <button
            className={styles.radioOption}
            onClick={() => setDraftTheme('dark')}
            role="radio"
            aria-checked={draftTheme === 'dark'}
            tabIndex={draftTheme === 'dark' ? 0 : -1}
          >
            <div className={styles.radioCircle} data-checked={draftTheme === 'dark'} />
            Dark
          </button>
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Jira Instance</h3>
        <input
          type="text"
          className={styles.textInput}
          value={draft.instance}
          onChange={(e) => setDraft((prev) => ({ ...prev, instance: e.target.value }))}
          placeholder="jiraprod.corp.companyname.com"
        />
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Jira User</h3>
        <input
          type="text"
          className={styles.textInput}
          value={draft.user}
          onChange={(e) => setDraft((prev) => ({ ...prev, user: e.target.value }))}
          placeholder="username"
        />
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Query</h3>
        <textarea
          className={styles.textArea}
          value={draft.query}
          onChange={(e) => setDraft((prev) => ({ ...prev, query: e.target.value }))}
          placeholder='(text ~ "") ORDER BY updated Desc'
          rows={3}
        />
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Authentication</h3>
        <p className={styles.description}>Personal Access Token - set JIRA_TOKEN in .env.local</p>
      </div>
    </Modal>
  )
}
