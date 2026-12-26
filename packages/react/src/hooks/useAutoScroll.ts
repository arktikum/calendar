import type { RefObject } from 'react'

import { useEffect } from 'react'

const EDGE_SIZE = 40
const MAX_SPEED = 12

/**
 * Scrolls while the pointer is near the top or the bottom edge, so an event can be dragged to a time out of sight.
 * The header covers the top of the scrolled content.
 */
export function useAutoScroll(
  scrollRef: RefObject<HTMLElement>,
  headerRef: RefObject<HTMLElement>,
  isActive: boolean
): void {
  useEffect(() => {
    const element = scrollRef.current
    const header = headerRef.current
    if (!isActive || !element || !header) return

    const { ownerDocument } = element
    let pointerY: number | null = null
    let frame = 0

    const handlePointerMove = (e: PointerEvent) => {
      pointerY = e.clientY
    }

    const scroll = () => {
      if (pointerY !== null) {
        const fromTop = pointerY - header.getBoundingClientRect().bottom
        const fromBottom = element.getBoundingClientRect().bottom - pointerY
        // Above the header, the event is dragged to the row of all-day events
        if (fromTop > 0 && fromTop < EDGE_SIZE) element.scrollTop -= getSpeed(fromTop)
        if (fromBottom < EDGE_SIZE) element.scrollTop += getSpeed(fromBottom)
      }
      frame = requestAnimationFrame(scroll)
    }

    ownerDocument.addEventListener('pointermove', handlePointerMove)
    frame = requestAnimationFrame(scroll)
    return () => {
      ownerDocument.removeEventListener('pointermove', handlePointerMove)
      cancelAnimationFrame(frame)
    }
  }, [scrollRef, headerRef, isActive])
}

function getSpeed(distanceToEdge: number): number {
  return Math.min(1, 1 - distanceToEdge / EDGE_SIZE) * MAX_SPEED
}
