import type { IRecurrence, RecurrenceFrequency } from '@arktikum/calendar-core'

import { addDays, getWeekOfMonth, isLastWeekOfMonth, LAST_WEEK_OF_MONTH } from '@arktikum/calendar-core'

import type { DateFormatter, WeekdayWidth } from './dateFormatter.ts'

import { getDateFormatter } from './dateFormatter.ts'

const WORKDAYS: readonly number[] = [1, 2, 3, 4, 5]

const UNITS: Record<RecurrenceFrequency, string> = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' }
const WEEKS_OF_MONTH = new Map([
  [1, 'first'],
  [2, 'second'],
  [3, 'third'],
  [4, 'fourth'],
  [LAST_WEEK_OF_MONTH, 'last'],
])

/** The most common ways to repeat an event that starts on the given date */
export function getRecurrencePresets(startDate: Date): readonly IRecurrence[] {
  const week = getWeekOfMonth(startDate)
  const presets: IRecurrence[] = [
    { frequency: 'daily', interval: 1 },
    { frequency: 'weekly', interval: 1, weekdays: WORKDAYS },
    { frequency: 'weekly', interval: 1 },
    { frequency: 'monthly', interval: 1 },
    { frequency: 'monthly', interval: 1, weekOfMonth: week },
  ]
  if (week !== LAST_WEEK_OF_MONTH && isLastWeekOfMonth(startDate)) {
    presets.push({ frequency: 'monthly', interval: 1, weekOfMonth: LAST_WEEK_OF_MONTH })
  }
  return [...presets, { frequency: 'yearly', interval: 1 }]
}

/** Compares only how often the events repeat, no matter when they stop */
export function isSameFrequency(a: IRecurrence, b: IRecurrence, startDate: Date): boolean {
  return (
    a.frequency === b.frequency &&
    a.interval === b.interval &&
    a.weekOfMonth === b.weekOfMonth &&
    getWeekdays(a, startDate).join() === getWeekdays(b, startDate).join()
  )
}

export function getWeekdays({ frequency, weekdays }: IRecurrence, startDate: Date): readonly number[] {
  return frequency === 'weekly' ? (weekdays ?? [startDate.getDay()]).toSorted((a, b) => a - b) : []
}

export function getWeekdayName(weekday: number, width: WeekdayWidth, format: DateFormatter): string {
  const sunday = new Date(2026, 0, 4)
  return format.weekday(addDays(sunday, weekday), width)
}

/** For example, "Every 2 weeks on Mon, Wed until Mar 31, 2026" */
export function formatRecurrence(recurrence: IRecurrence, startDate: Date): string {
  const { interval, until, count } = recurrence
  // Names in another language would look strange in the middle of an English sentence
  const format = getDateFormatter({ locale: 'en' })
  const unit = UNITS[recurrence.frequency]
  const isWorkdays = interval === 1 && getWeekdays(recurrence, startDate).join() === WORKDAYS.join()

  const days = isWorkdays
    ? 'Every weekday'
    : `Every ${interval === 1 ? unit : `${interval} ${unit}s`}${formatDays(recurrence, startDate, format)}`

  if (until) return `${days} until ${format.date(until)}`
  return count === undefined ? days : `${days}, ${count === 1 ? 'once' : `${count} times`}`
}

function formatDays(recurrence: IRecurrence, startDate: Date, format: DateFormatter): string {
  switch (recurrence.frequency) {
    case 'daily':
      return ''
    case 'weekly': {
      const weekdays = getWeekdays(recurrence, startDate)
      const width = weekdays.length === 1 ? 'long' : 'short'
      return ` on ${weekdays.map((weekday) => getWeekdayName(weekday, width, format)).join(', ')}`
    }
    case 'monthly':
      return recurrence.weekOfMonth === undefined
        ? ` on day ${startDate.getDate()}`
        : ` on the ${WEEKS_OF_MONTH.get(recurrence.weekOfMonth)} ${format.weekday(startDate, 'long')}`
    case 'yearly':
      return ` on ${format.monthDay(startDate)}`
  }
}
