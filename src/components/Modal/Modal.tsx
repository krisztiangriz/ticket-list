import { useEffect, useRef, useState, useCallback } from 'react'
import { CloseIcon, CheckIcon } from '../Icons/Icons'
import styles from './Modal.module.css'

let openModalCount = 0
function lockScroll() {
  if (openModalCount++ === 0) document.body.style.overflow = 'hidden'
}
function unlockScroll() {
  if (--openModalCount <= 0) { openModalCount = 0; document.body.style.overflow = '' }
}

interface ModalProps {
  title: string
  open: boolean
  onClose: () => void
  onConfirm?: () => void
  children: React.ReactNode
  confirmDisabled?: boolean
  compact?: boolean
  footerLeft?: React.ReactNode
}

export function Modal({
  title,
  open,
  onClose,
  onConfirm,
  children,
  confirmDisabled,
  compact,
  footerLeft,
}: ModalProps) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)
  const [scrolledTop, setScrolledTop] = useState(false)
  const [scrolledBottom, setScrolledBottom] = useState(false)

  const checkOverflow = useCallback(() => {
    const el = bodyRef.current
    if (!el) return
    setScrolledTop(el.scrollTop > 0)
    setScrolledBottom(el.scrollTop + el.clientHeight < el.scrollHeight - 1)
  }, [])

  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(checkOverflow)
    return () => cancelAnimationFrame(frame)
  }, [open, children, checkOverflow])

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return

      if (e.key === 'Escape') {
        onClose()
        return
      }

      if (e.key === 'Enter' && onConfirm && !confirmDisabled) {
        const active = document.activeElement
        const inInteractive = active?.tagName === 'INPUT' ||
          active?.tagName === 'TEXTAREA' ||
          active?.tagName === 'SELECT' ||
          active?.tagName === 'BUTTON' ||
          (active as HTMLElement)?.isContentEditable
        if (inInteractive) return
        e.preventDefault()
        onConfirm()
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]):not([tabindex="-1"]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        if (focusables.length === 0) return
        const first = focusables[0]!
        const last = focusables[focusables.length - 1]!
        const isInsideModal = modalRef.current.contains(document.activeElement)
        if (e.shiftKey) {
          if (!isInsideModal || document.activeElement === first) {
            e.preventDefault()
            last.focus()
          }
        } else {
          if (!isInsideModal || document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose, onConfirm, confirmDisabled])

  const didAutoFocus = useRef(false)
  useEffect(() => {
    if (open && !didAutoFocus.current && modalRef.current) {
      const first = modalRef.current.querySelector<HTMLElement>(
        'input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'
      )
      first?.focus()
      didAutoFocus.current = true
    }
    if (!open) didAutoFocus.current = false
  }, [open])

  useEffect(() => {
    if (!open) return
    lockScroll()
    return unlockScroll
  }, [open])

  if (!open) return null

  return (
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div ref={modalRef} className={compact ? `${styles.modal} ${styles.modalCompact}` : styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className={scrolledTop ? styles.headerBorder : styles.header}>
          <h1 className={styles.title} id="modal-title">{title}</h1>
          <button className={styles.closeButton} onClick={onClose} aria-label="Close" tabIndex={0}>
            <CloseIcon />
          </button>
        </div>

        <div className={styles.body} ref={bodyRef} onScroll={checkOverflow}>{children}</div>

        <div className={scrolledBottom ? styles.footerBorder : styles.footer}>
          {footerLeft && <div className={styles.footerLeft}>{footerLeft}</div>}
          <div className={styles.footerRight}>
            <button className={styles.footerButton} onClick={onClose} aria-label="Cancel" tabIndex={0}>
              <CloseIcon />
            </button>
            {onConfirm && (
              <button
                className={styles.footerButton}
                onClick={onConfirm}
                disabled={confirmDisabled}
                aria-label="Confirm"
                tabIndex={0}
                style={{ opacity: confirmDisabled ? 0.4 : 1 }}
              >
                <CheckIcon />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
