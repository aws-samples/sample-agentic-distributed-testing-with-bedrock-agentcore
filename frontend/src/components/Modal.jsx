import { useEffect, useId, useRef } from 'react'
import styles from './Modal.module.css'
import Icon from './Icon'
import { trapTarget, needsBoxFocus, FOCUSABLE } from '../utils/focusTrap'

// closeOnEscape and trapFocus are opt-in so dialogs holding typed input (AI drafts, settings) keep
// their current behaviour; a click outside still closes every dialog as before.
export default function Modal({ open, onClose, title, children, footer, width, closeOnEscape = false, trapFocus = false }) {
  const titleId = useId()
  const boxRef = useRef(null)
  // trapFocus dialogs only: take focus on open (unless a field inside already has it), give it
  // back to the opener on close, and take it again if the focused control is removed (Escape and
  // Tab keep working). Other dialogs behave as they did before.
  useEffect(() => {
    if (!open || !trapFocus) return
    const box = boxRef.current
    const opener = document.activeElement
    const reclaim = (lostOnly) => { if (needsBoxFocus(document.activeElement, box, document.body, lostOnly)) box.focus() }
    reclaim(false)
    const observer = new MutationObserver(() => reclaim(true))
    observer.observe(box, { childList: true, subtree: true })
    return () => { observer.disconnect(); if (opener instanceof HTMLElement) opener.focus() }
  }, [open, trapFocus])
  if (!open) return null
  const onKeyDown = (e) => {
    if (closeOnEscape && e.key === 'Escape') { e.stopPropagation(); onClose() }
    if (trapFocus && e.key === 'Tab') {
      const items = [...boxRef.current.querySelectorAll(FOCUSABLE)]
      const to = trapTarget(items, document.activeElement, e.shiftKey)
      if (to) { e.preventDefault(); to.focus() }
    }
  }
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className={styles.box}
        style={width ? { width } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <span id={titleId}>{title}</span>
          <span style={{ flex: 1 }} />
          <button className="btn btn-sm" onClick={onClose}><Icon name="close" size={14} /></button>
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  )
}
