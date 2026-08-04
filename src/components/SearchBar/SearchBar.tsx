import { useState, useRef, useEffect } from 'react'
import { SearchIcon } from '../Icons/Icons'
import styles from './SearchBar.module.css'

interface SearchBarProps {
  open: boolean
  onClose: () => void
  query: string
  onChange: (query: string) => void
}

export function SearchBar({ open, onClose, query, onChange }: SearchBarProps) {
  const [localQuery, setLocalQuery] = useState(query)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setLocalQuery(query)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open, query])

  useEffect(() => {
    onChange(localQuery)
  }, [localQuery, onChange])

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} role="presentation" />
      <div className={styles.container}>
        <div className={styles.inputWrapper}>
          <SearchIcon />
          <input
            ref={inputRef}
            className={styles.input}
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Search tickets..."
            aria-label="Search tickets"
            role="combobox"
            aria-expanded="false"
            aria-haspopup="listbox"
          />
        </div>
      </div>
    </>
  )
}
