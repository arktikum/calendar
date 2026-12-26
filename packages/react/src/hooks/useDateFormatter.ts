import type { DateFormatter } from '@/utils/dateFormatter.ts'

import { getDateFormatter } from '@/utils/dateFormatter.ts'

import { useCalendarUpdates } from './useCalendar.ts'

const UPDATES = ['config:changed'] as const

export function useDateFormatter(): DateFormatter {
  return getDateFormatter(useCalendarUpdates(UPDATES).config)
}
