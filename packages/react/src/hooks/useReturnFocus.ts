import type { RefObject } from 'react'

import { useLayoutEffect } from 'react'

import { findCalendarRoot } from '@/utils/root.ts'

/**
 * Returns the focus to where it was before the element was opened. Keyboard shortcuts work only
 * while the focus is inside of the calendar, so it must not get lost together with a closed element.
 */
export function useReturnFocus(ref: RefObject<HTMLElement>): void {
  useLayoutEffect(() => {
    const element = ref.current
    const root = element && findCalendarRoot(element)
    if (!element || !root) return

    const { ownerDocument } = element
    const opener = ownerDocument.activeElement as HTMLElement | null

    return () => {
      if (!element.contains(ownerDocument.activeElement)) return

      const target = opener && root.contains(opener) ? opener : root
      target.focus({ preventScroll: true })
    }
  }, [ref])
}
