import type { IEventCategory } from '@arktikum/calendar-core'

import { useCalendarUpdates } from './useCalendar.ts'

const UPDATES = ['categories:changed'] as const

/**
 * Subscribe to category changes and return the current category list.
 */
export function useCategories(): readonly IEventCategory[] {
  return useCalendarUpdates(UPDATES).getCategories()
}
