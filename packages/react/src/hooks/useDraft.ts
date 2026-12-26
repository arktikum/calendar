import type { IEventDraft } from '@arktikum/calendar-core'

import { useCalendarUpdates } from './useCalendar.ts'

const UPDATES = ['draft:changed'] as const

/**
 * Subscribe to the event that is being created or edited.
 */
export function useDraft(): IEventDraft | null {
  return useCalendarUpdates(UPDATES).draft
}
