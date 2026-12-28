import type {
  DateInput,
  EventId,
  ICalendarEvent,
  IEventDates,
  IEventInput,
  IEventUpdate,
  IRecurrence,
  IRecurrenceInput,
} from '@/types/index.ts'

import { getFirstDay } from '@/calculations/occurrences.ts'
import {
  addDays,
  addMinutes,
  DAYS_PER_WEEK,
  differenceInDays,
  getWeekOfMonth,
  isDateWithoutTime,
  LAST_WEEK_OF_MONTH,
  parseDate,
  startOfDay,
} from '@/utils/date.ts'
import { invariant } from '@/utils/invariant.ts'

const DEFAULT_DURATION = 60
const MAX_INTERVAL = 1000

export function createEvent(id: EventId, input: IEventInput): ICalendarEvent {
  const { name, startDate, endDate, allDay = isDateWithoutTime(startDate) } = input
  const dates = createDates(startDate, endDate, allDay)

  return {
    id,
    name,
    ...dates,
    categoryId: input.categoryId ?? undefined,
    location: input.location ?? undefined,
    description: input.description ?? undefined,
    recurrence: input.recurrence ? createRecurrence(input.recurrence, dates.startDate) : undefined,
    readOnly: input.readOnly ?? false,
    resizable: input.resizable ?? true,
  }
}

export function applyUpdates(event: ICalendarEvent, updates: IEventUpdate): ICalendarEvent {
  const dates = createDates(
    updates.startDate ?? event.startDate,
    updates.endDate ?? event.endDate,
    updates.allDay ?? event.allDay
  )

  return {
    ...event,
    ...dates,
    name: updates.name ?? event.name,
    categoryId: applyUpdate(event.categoryId, updates.categoryId),
    location: applyUpdate(event.location, updates.location),
    description: applyUpdate(event.description, updates.description),
    recurrence:
      updates.recurrence === undefined
        ? event.recurrence && moveRecurrence(event.recurrence, event.startDate, dates.startDate)
        : updates.recurrence
          ? createRecurrence(updates.recurrence, dates.startDate)
          : undefined,
    readOnly: updates.readOnly ?? event.readOnly,
    resizable: updates.resizable ?? event.resizable,
  }
}

function applyUpdate<T>(current: T | undefined, update: T | null | undefined): T | undefined {
  return update === undefined ? current : (update ?? undefined)
}

function createDates(start: DateInput, end: DateInput | undefined, allDay: boolean): IEventDates {
  const startDate = parseDate(start)

  if (allDay) {
    const firstDay = startOfDay(startDate)
    const nextDay = addDays(firstDay, 1)
    const lastDay = end === undefined ? nextDay : ceilToDay(parseDate(end))
    return { startDate: firstDay, endDate: lastDay > firstDay ? lastDay : nextDay, allDay }
  }

  const endDate = end === undefined ? addMinutes(startDate, DEFAULT_DURATION) : parseDate(end)
  return { startDate, endDate: endDate > startDate ? endDate : startDate, allDay }
}

function ceilToDay(date: Date): Date {
  const day = startOfDay(date)
  return day < date ? addDays(day, 1) : day
}

function createRecurrence(input: IRecurrenceInput, startDate: Date): IRecurrence {
  const { frequency, interval = 1, weekdays, weekOfMonth, until, count, excludedDates } = input
  // Without these checks the recurrence would never reach the next occurrence
  invariant(isInterval(interval), `Recurrence interval must be an integer from 1 to ${MAX_INTERVAL}`)
  invariant(weekdays?.every(isWeekday) ?? true, 'Recurrence weekdays must be integers from 0 to 6')
  invariant(weekOfMonth === undefined || isWeekOfMonth(weekOfMonth), 'Recurrence week of month must be 1-4 or -1')

  const recurrence: IRecurrence = {
    frequency,
    interval,
    weekdays: weekdays?.length ? weekdays : undefined,
    weekOfMonth,
    count,
    excludedDates: excludedDates?.map((date) => startOfDay(parseDate(date))),
  }
  if (until === undefined) return recurrence

  // An event that ends before it starts would disappear from the calendar
  const firstDay = getFirstDay(startDate, recurrence)
  const lastDay = startOfDay(parseDate(until))
  return { ...recurrence, until: lastDay > firstDay ? lastDay : firstDay }
}

function isInterval(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= MAX_INTERVAL
}

function isWeekday(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value < DAYS_PER_WEEK
}

function isWeekOfMonth(value: number): boolean {
  return value === LAST_WEEK_OF_MONTH || (Number.isInteger(value) && value >= 1 && value <= 4)
}

/** All occurrences move together with the event */
function moveRecurrence(recurrence: IRecurrence, from: Date, to: Date): IRecurrence {
  const days = differenceInDays(from, to)
  if (days === 0) return recurrence

  const { weekdays, weekOfMonth, until, excludedDates } = recurrence
  return {
    ...recurrence,
    weekdays: weekdays?.map((weekday) => addDays(to, weekday - from.getDay()).getDay()),
    weekOfMonth: weekOfMonth === undefined ? undefined : getWeekOfMonth(to, weekOfMonth === LAST_WEEK_OF_MONTH),
    until: until && addDays(until, days),
    excludedDates: excludedDates?.map((date) => addDays(date, days)),
  }
}
