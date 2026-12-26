import type { CalendarView, ICalendarConfig } from '@arktikum/calendar-core'

import { useCalendarUpdates } from './useCalendar.ts'

const UPDATES = ['view:changed', 'config:changed'] as const

export interface UseCalendarViewResult {
  view: CalendarView
  date: Date
  visibleDays: readonly Date[]
  config: ICalendarConfig
}

/**
 * Subscribe to navigation and settings.
 */
export function useCalendarView(): UseCalendarViewResult {
  const { view, date, visibleDays, config } = useCalendarUpdates(UPDATES)
  return { view, date, visibleDays, config }
}
