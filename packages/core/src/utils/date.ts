import type { DateInput, ITimeRange } from '@/types/index.ts'

import { invariant } from '@/utils/invariant.ts'

export const MS_PER_MINUTE = 60 * 1000
export const MINUTES_PER_DAY = 24 * 60
export const MS_PER_DAY = MINUTES_PER_DAY * MS_PER_MINUTE
export const DAYS_PER_WEEK = 7
export const LAST_WEEK_OF_MONTH = -1

const DATE_WITHOUT_TIME = /^\d{4}-\d{2}-\d{2}$/

export function isDateWithoutTime(value: DateInput): boolean {
  return typeof value === 'string' && DATE_WITHOUT_TIME.test(value)
}

export function parseDate(value: DateInput): Date {
  // JavaScript reads dates without a time as UTC, which is another day in a half of the time zones
  const date = new Date(isDateWithoutTime(value) ? `${value}T00:00` : value)
  invariant(!isNaN(date.getTime()), 'Invalid date value')
  return date
}

/** Local date in the YYYY-MM-DD format */
export function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function sameDay(dateA: Date, dateB: Date): boolean {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  )
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function startOfWeek(date: Date, weekStartsOn: number): Date {
  return addDays(startOfDay(date), -((date.getDay() - weekStartsOn + DAYS_PER_WEEK) % DAYS_PER_WEEK))
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

/** Keeps the local time, even when the days are shorter or longer because of daylight saving */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

/** Never skips a month: one month after January 31 is the last day of February */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date)
  result.setDate(1)
  result.setMonth(result.getMonth() + months)
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate()
  result.setDate(Math.min(date.getDate(), lastDay))
  return result
}

/** Which Monday, Tuesday, etc. of the month it is: 1-4, or -1 for the last one. The fifth one is always the last */
export function getWeekOfMonth(date: Date, preferLast = false): number {
  const week = Math.ceil(date.getDate() / DAYS_PER_WEEK)
  return week > 4 || (preferLast && isLastWeekOfMonth(date)) ? LAST_WEEK_OF_MONTH : week
}

export function isLastWeekOfMonth(date: Date): boolean {
  return addDays(date, DAYS_PER_WEEK).getMonth() !== date.getMonth()
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * MS_PER_MINUTE)
}

/** Number of midnights between the dates */
export function differenceInDays(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / MS_PER_DAY)
}

export function getMinuteOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes()
}

/** Local time on the given day. Minutes outside of the day lead to the neighbouring days */
export function setMinuteOfDay(day: Date, minutes: number): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes)
}

/** The end of a range is exclusive: a range until Friday 00:00 ends on Thursday */
export function getLastDay({ startDate, endDate }: ITimeRange): Date {
  return startOfDay(endDate > startDate ? new Date(endDate.getTime() - 1) : endDate)
}

/** A moment without a duration belongs to the range that starts with it */
export function intersects(a: ITimeRange, b: ITimeRange): boolean {
  return a.startDate < b.endDate && (a.endDate > b.startDate || a.startDate >= b.startDate)
}
