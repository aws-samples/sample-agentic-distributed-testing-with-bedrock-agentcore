// Focus-trap rule for dialogs, kept pure so it can be tested without a DOM.

/**
 * Where Tab should move focus so it stays inside a dialog.
 * items: the dialog's focusable elements in tab order; active: the focused element.
 * Returns the element to focus, or null when the browser's own Tab move stays inside.
 * Focus on the dialog box itself (not in items) or outside it goes to the first/last item.
 */
export function trapTarget(items, active, shift) {
  if (items.length === 0) return null
  const first = items[0], last = items[items.length - 1]
  const i = items.indexOf(active)
  if (i === -1) return shift ? last : first
  if (shift && active === first) return last
  if (!shift && active === last) return first
  return null
}

export const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Whether a dialog should pull focus onto its own box. Focus already on a control inside
 * it (an autoFocus field) is always left alone. On open (lostOnly false) focus anywhere else
 * moves in; afterwards (lostOnly true) only focus that fell to the page body does, which is
 * what a removed focused control leaves behind.
 */
export function needsBoxFocus(active, box, body, lostOnly = false) {
  if (active && box.contains(active)) return false
  return lostOnly ? (!active || active === body) : true
}
