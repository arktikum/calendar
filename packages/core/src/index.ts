import type { ICalendarOptions } from '@/types/index.ts'

import { CalendarController } from '@/controller/CalendarController.ts'

export function createCalendar(options: Partial<ICalendarOptions> = {}): CalendarController {
  return new CalendarController(options)
}

export { createCalendar as default }

export { CalendarController } from './controller/CalendarController.ts'

export { bindHistory, bindToHistory, createHistory } from './history/index.ts'
export type { IBoundHistory, IHistory, IHistoryAction, IWritableHistory } from './history/index.ts'

export type {
  EventId,
  ICalendarEvent,
  IEventDates,
  IEventDraft,
  IEventInput,
  IEventOccurrence,
  IEventUpdate,
  OccurrenceId,
} from './types/index.ts'

export type { CategoryId, CategoryStyle, IEventCategory, IEventCategoryUpdate } from './types/index.ts'

export type { IRecurrence, IRecurrenceInput, RecurrenceFrequency, RecurrenceScope } from './types/index.ts'

export type { DateInput, ITimeRange } from './types/index.ts'
export { duration } from './types/index.ts'

export type { ICalendarEventMap, IEventChange, IEventEmitter, Unsubscribe } from './types/index.ts'

export type { CalendarView, ICalendarConfig, ICalendarOptions } from './types/index.ts'
export { DEFAULT_CALENDAR_CONFIG } from './types/index.ts'

export type { IDayRowSegment, ILimitedDayRow, ITimeGridSegment } from './types/index.ts'
export { isLongEvent, isOnDay, layoutDayRow, layoutTimeGrid, limitDayRow } from './layout/index.ts'

export type { EventEdge, ISlot } from './types/index.ts'
export {
  compareOccurrences,
  getDatesAt,
  getDatesBetween,
  getMonthWeeks,
  moveDates,
  resizeDates,
  toOccurrence,
} from './calculations/index.ts'

export { EventEmitter } from './events/EventEmitter.ts'

export {
  addDays,
  addMinutes,
  addMonths,
  differenceInDays,
  getLastDay,
  getMinuteOfDay,
  getWeekOfMonth,
  isLastWeekOfMonth,
  LAST_WEEK_OF_MONTH,
  MINUTES_PER_DAY,
  parseDate,
  sameDay,
  setMinuteOfDay,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toDateString,
} from './utils/date.ts'
