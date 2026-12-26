import type { IPoint } from './slots.ts'

export interface DragHandlers {
  onStart: () => void
  onMove: (point: IPoint) => void
  onDrop: () => void
  onCancel: () => void
}

const ACTIVATION_DISTANCE = 5

/** Follows the pointer until it is released. The drag starts only when the pointer moves, otherwise it is a click */
export function trackDrag(event: React.PointerEvent, { onStart, onMove, onDrop, onCancel }: DragHandlers): void {
  const { ownerDocument } = event.currentTarget
  const listeners = new AbortController()
  const start = { x: event.clientX, y: event.clientY }
  let point = start
  let isActive = false

  const finish = (onFinish: () => void) => {
    listeners.abort()
    if (isActive) {
      suppressNextClick(ownerDocument)
      onFinish()
    }
  }

  const handleMove = (e: PointerEvent) => {
    // The button was released outside of the window
    if (e.buttons === 0) {
      finish(onDrop)
      return
    }

    point = { x: e.clientX, y: e.clientY }
    if (!isActive && Math.hypot(point.x - start.x, point.y - start.y) >= ACTIVATION_DISTANCE) {
      isActive = true
      onStart()
    }
    if (isActive) onMove(point)
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isActive) {
      e.stopPropagation()
      finish(onCancel)
    }
  }

  const options = { signal: listeners.signal }
  ownerDocument.addEventListener('pointermove', handleMove, options)
  ownerDocument.addEventListener('pointerup', () => finish(onDrop), options)
  ownerDocument.addEventListener('pointercancel', () => finish(onCancel), options)
  ownerDocument.addEventListener('keydown', handleKeyDown, { ...options, capture: true })
  // The calendar moves under the pointer
  ownerDocument.addEventListener('scroll', () => isActive && onMove(point), { ...options, capture: true })
}

/** The browser fires a click right after the end of a drag; it must not count as a click on the event. */
function suppressNextClick(ownerDocument: Document): void {
  const handleClick = (e: MouseEvent) => e.stopPropagation()

  ownerDocument.addEventListener('click', handleClick, { capture: true, once: true })
  setTimeout(() => ownerDocument.removeEventListener('click', handleClick, { capture: true }))
}
