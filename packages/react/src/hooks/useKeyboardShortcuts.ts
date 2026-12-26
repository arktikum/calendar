import type { CalendarController } from '@arktikum/calendar-core'

import { useCallback } from 'react'

import { useInteractionContext } from '@/context/InteractionContext.tsx'
import { isTextField } from '@/utils/root.ts'

import { useCalendar } from './useCalendar.ts'

/** The same keys as in Google Calendar */
const SHORTCUTS: Record<string, (controller: CalendarController) => void> = {
  t: (controller) => controller.goToToday(),
  j: (controller) => controller.goToNext(),
  n: (controller) => controller.goToNext(),
  k: (controller) => controller.goToPrevious(),
  p: (controller) => controller.goToPrevious(),
  d: (controller) => controller.setView('day'),
  w: (controller) => controller.setView('week'),
  m: (controller) => controller.setView('month'),
  a: (controller) => controller.setView('agenda'),
  c: (controller) => {
    if (controller.config.editable) controller.startDraft()
  },
}

/**
 * Handles keys only while the focus is inside of the calendar, so they never affect the rest of the page.
 */
export function useKeyboardShortcuts(): (e: React.KeyboardEvent) => void {
  const controller = useCalendar()
  const { scopeQuestion, closePopover, removeOccurrence } = useInteractionContext()

  return useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Otherwise it could also close a dialog with the calendar
        if (closePopover()) e.stopPropagation()
        return
      }

      const { draft, selectedOccurrence } = controller
      if (scopeQuestion || draft || isTextField(e.target) || e.ctrlKey || e.metaKey || e.altKey) return

      const isRemoving = e.key === 'Backspace' || e.key === 'Delete'
      if (isRemoving && selectedOccurrence && controller.isEditable(selectedOccurrence.event)) {
        e.preventDefault()
        removeOccurrence(selectedOccurrence)
        return
      }

      const shortcut = SHORTCUTS[e.key.toLowerCase()]
      if (shortcut) {
        // The key must not get into the title of a new event
        e.preventDefault()
        shortcut(controller)
      }
    },
    [closePopover, controller, removeOccurrence, scopeQuestion]
  )
}
