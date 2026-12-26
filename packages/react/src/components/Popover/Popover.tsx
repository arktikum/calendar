import type { ReactNode } from 'react'

import { useEffect, useLayoutEffect, useRef } from 'react'

import { useInteractionContext } from '@/context/index.ts'
import { useReturnFocus } from '@/hooks/index.ts'
import { findAnchor } from '@/utils/anchor.ts'
import { getPopoverPosition } from '@/utils/popoverPosition.ts'
import { findCalendarRoot } from '@/utils/root.ts'

import styles from './Popover.module.css'

export interface PopoverProps {
  kind: 'day' | 'event'
  /** CSS selector of the element that the popover belongs to */
  anchor: string
  label: string
  children: ReactNode
}

export function Popover({ kind, anchor, label, children }: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { pointerRef, closePopoversOutside } = useInteractionContext()

  useLayoutEffect(() => {
    const popover = ref.current
    const root = popover && findCalendarRoot(popover)
    if (!popover || !root) return

    // The popover stays where it was opened. It would be hard to use if it followed the event during editing
    const anchorRect = findAnchor(root, anchor, pointerRef.current)
    const update = () => {
      const bounds = root.getBoundingClientRect()
      const { x, y } = getPopoverPosition(popover.getBoundingClientRect(), anchorRect, bounds)
      popover.style.translate = `${x - bounds.left}px ${y - bounds.top}px`
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(popover)
    observer.observe(root)
    return () => observer.disconnect()
  }, [anchor, pointerRef])

  useReturnFocus(ref)
  useLayoutEffect(() => ref.current?.focus({ preventScroll: true }), [])

  // Clicks inside of the calendar are handled by its root element
  useEffect(() => {
    const root = ref.current && findCalendarRoot(ref.current)
    if (!root) return

    const { ownerDocument } = root
    const handlePointerDown = (e: PointerEvent) => {
      if (!root.contains(e.target as Node)) closePopoversOutside(e)
    }
    ownerDocument.addEventListener('pointerdown', handlePointerDown, { capture: true })
    return () => ownerDocument.removeEventListener('pointerdown', handlePointerDown, { capture: true })
  }, [closePopoversOutside])

  return (
    <div
      ref={ref}
      className={styles.popover}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      data-popover={kind}
    >
      {children}
    </div>
  )
}
