import type { ICalendarEvent, IEventInput, IEventOccurrence, ITimeRange } from '@/types/index.ts'

import { getEventOccurrences, toOccurrence } from '@/calculations/occurrences.ts'
import { createEvent } from '@/core/calendarEvent.ts'
import { parseDate, toDateString } from '@/utils/date.ts'

export function event(input: Partial<IEventInput> & Pick<IEventInput, 'startDate'>): ICalendarEvent {
  return createEvent(input.id ?? 'event', { name: 'Event', ...input })
}

export function occurrence(id: string, startDate: string, endDate?: string): IEventOccurrence {
  return toOccurrence(event({ id, startDate, endDate }))
}

export function range(startDate: string, endDate: string): ITimeRange {
  return { startDate: parseDate(startDate), endDate: parseDate(endDate) }
}

/** Days when the event starts within the range */
export function startDays(event: ICalendarEvent, startDate: string, endDate: string): string[] {
  return getEventOccurrences(event, range(startDate, endDate)).map((occurrence) => toDateString(occurrence.startDate))
}

/** Local time in the format of the event input, e.g. '2026-01-05T10:00' */
export function toLocalString(date: Date): string {
  return `${toDateString(date)}T${date.toTimeString().slice(0, 5)}`
}
