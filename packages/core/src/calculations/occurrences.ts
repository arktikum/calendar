import type { ICalendarEvent, IEventOccurrence, IRecurrence, ITimeRange } from '@/types/index.ts'

import {
  addDays,
  DAYS_PER_WEEK,
  differenceInDays,
  intersects,
  LAST_WEEK_OF_MONTH,
  sameDay,
  startOfDay,
  startOfWeek,
  toDateString,
} from '@/utils/date.ts'

/** Like in iCalendar, "every second week" counts weeks from Monday and doesn't depend on the calendar settings */
const WEEK_STARTS_ON = 1

export function getEventOccurrences(event: ICalendarEvent, range: ITimeRange): IEventOccurrence[] {
  const { recurrence } = event
  if (!recurrence) {
    return intersects(event, range) ? [toOccurrence(event)] : []
  }

  // An occurrence that started earlier may still last at the beginning of the range
  const from = addDays(range.startDate, -differenceInDays(event.startDate, event.endDate))

  const occurrences: IEventOccurrence[] = []
  for (const day of iterateDays(event.startDate, recurrence, from)) {
    if (day >= range.endDate) break

    const occurrence = createOccurrence(event, day)
    if (intersects(occurrence, range) && !isExcluded(recurrence, day)) {
      occurrences.push(occurrence)
    }
  }
  return occurrences
}

export function toOccurrence(event: ICalendarEvent): IEventOccurrence {
  const { id, startDate, endDate, allDay } = event
  return { id: String(id), event, startDate, endDate, allDay }
}

/** The first day of a recurring event. It is later than the start when the event repeats on other weekdays */
export function getFirstDay(startDate: Date, recurrence: IRecurrence): Date {
  return iterateDays(startDate, { ...recurrence, until: undefined, count: undefined }).next().value
}

export function hasOccurrences(event: ICalendarEvent, recurrence: IRecurrence): boolean {
  for (const day of iterateDays(event.startDate, recurrence)) {
    if (!isExcluded(recurrence, day)) return true
  }
  return false
}

/** Includes the excluded occurrences, like `count` of the recurrence */
export function countOccurrencesBefore(event: ICalendarEvent, recurrence: IRecurrence, date: Date): number {
  let count = 0
  for (const day of iterateDays(event.startDate, recurrence)) {
    if (day >= startOfDay(date)) break
    count++
  }
  return count
}

/** Longer events come first when they start at the same time */
export function compareOccurrences(a: IEventOccurrence, b: IEventOccurrence): number {
  return (
    Number(b.allDay) - Number(a.allDay) ||
    a.startDate.getTime() - b.startDate.getTime() ||
    b.endDate.getTime() - a.endDate.getTime()
  )
}

function createOccurrence(event: ICalendarEvent, day: Date): IEventOccurrence {
  const days = differenceInDays(event.startDate, day)
  return {
    id: `${event.id}:${toDateString(day)}`,
    event,
    startDate: addDays(event.startDate, days),
    endDate: addDays(event.endDate, days),
    allDay: event.allDay,
  }
}

function isExcluded(recurrence: IRecurrence, day: Date): boolean {
  return recurrence.excludedDates?.some((date) => sameDay(date, day)) ?? false
}

/** Days when the event starts, in ascending order. The days before `from` may be skipped */
function* iterateDays(startDate: Date, recurrence: IRecurrence, from = startDate): Generator<Date> {
  const { interval, until, count } = recurrence
  const firstDay = startOfDay(startDate)

  // Every occurrence has to be visited to know its number
  const skippedPeriods = count === undefined ? Math.max(0, countPeriods(recurrence, firstDay, from)) : 0
  let occurrenceCount = 0

  for (let period = Math.floor(skippedPeriods / interval); ; period++) {
    for (const day of getDaysOfPeriod(recurrence, firstDay, period * interval)) {
      if (day < firstDay) continue
      if (until && day > until) return
      if (count !== undefined && occurrenceCount >= count) return

      occurrenceCount++
      yield day
    }
  }
}

function countPeriods({ frequency }: IRecurrence, firstDay: Date, date: Date): number {
  const years = date.getFullYear() - firstDay.getFullYear()
  switch (frequency) {
    case 'daily':
      return differenceInDays(firstDay, date)
    case 'weekly':
      return Math.floor(differenceInDays(startOfWeek(firstDay, WEEK_STARTS_ON), date) / DAYS_PER_WEEK)
    case 'monthly':
      return years * 12 + date.getMonth() - firstDay.getMonth()
    case 'yearly':
      return years
  }
}

function getDaysOfPeriod(recurrence: IRecurrence, firstDay: Date, offset: number): Date[] {
  const { frequency, weekdays = [firstDay.getDay()], weekOfMonth } = recurrence
  switch (frequency) {
    case 'daily':
      return [addDays(firstDay, offset)]

    case 'weekly': {
      const monday = addDays(startOfWeek(firstDay, WEEK_STARTS_ON), offset * DAYS_PER_WEEK)
      return Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(monday, index)).filter((day) =>
        weekdays.includes(day.getDay())
      )
    }

    case 'monthly': {
      const year = firstDay.getFullYear()
      const month = firstDay.getMonth() + offset
      return weekOfMonth === undefined
        ? getDayIfExists(year, month, firstDay.getDate())
        : [getWeekdayOfMonth(year, month, firstDay.getDay(), weekOfMonth)]
    }

    case 'yearly':
      return getDayIfExists(firstDay.getFullYear() + offset, firstDay.getMonth(), firstDay.getDate())
  }
}

/** Months without the 31st and years without February 29 have no occurrence */
function getDayIfExists(year: number, month: number, dayOfMonth: number): Date[] {
  const day = new Date(year, month, dayOfMonth)
  return day.getDate() === dayOfMonth ? [day] : []
}

function getWeekdayOfMonth(year: number, month: number, weekday: number, week: number): Date {
  if (week === LAST_WEEK_OF_MONTH) {
    const lastDay = new Date(year, month + 1, 0)
    return addDays(lastDay, -((lastDay.getDay() - weekday + DAYS_PER_WEEK) % DAYS_PER_WEEK))
  }

  const firstDay = new Date(year, month, 1)
  const daysToWeekday = (weekday - firstDay.getDay() + DAYS_PER_WEEK) % DAYS_PER_WEEK
  return addDays(firstDay, daysToWeekday + (week - 1) * DAYS_PER_WEEK)
}
