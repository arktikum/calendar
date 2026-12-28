/**
 * Changes of event dates in the editor
 */

import type { ICalendarConfig, IEventDates } from '@arktikum/calendar-core'

import { addDays, getLastDay, getMinuteOfDay, moveDates, setMinuteOfDay, startOfDay } from '@arktikum/calendar-core'

const DEFAULT_START_MINUTE = 9 * 60

/** Keeps the length of the event */
export function changeStart(dates: IEventDates, startDate: Date): IEventDates {
  const toSlot = (date: Date) => ({ day: startOfDay(date), minute: dates.allDay ? null : getMinuteOfDay(date) })
  return moveDates(dates, toSlot(dates.startDate), toSlot(startDate), { snapMinutes: 1, defaultDuration: 0 })
}

/** The last day of an all-day event, or the exact end of a timed one. The event never ends before the start */
export function changeEnd(dates: IEventDates, date: Date): IEventDates {
  const { startDate, allDay } = dates
  if (allDay) return { ...dates, endDate: addDays(date > startDate ? date : startDate, 1) }
  if (date > startDate) return { ...dates, endDate: date }

  // "22:00 - 2:00" ends on the next day
  const endMinute = getMinuteOfDay(date)
  const isNextDay = endMinute <= getMinuteOfDay(startDate)
  return { ...dates, endDate: setMinuteOfDay(addDays(startDate, isNextDay ? 1 : 0), endMinute) }
}

/** Covers the same days, or only the first one when the event can't have a custom length */
export function changeAllDay(
  dates: IEventDates,
  allDay: boolean,
  { defaultDuration }: Pick<ICalendarConfig, 'defaultDuration'>,
  resizable = true
): IEventDates {
  const firstDay = startOfDay(dates.startDate)
  const lastDay = resizable ? getLastDay(dates) : firstDay
  if (allDay) return { startDate: firstDay, endDate: addDays(lastDay, 1), allDay }

  return {
    startDate: setMinuteOfDay(firstDay, DEFAULT_START_MINUTE),
    endDate: setMinuteOfDay(lastDay, DEFAULT_START_MINUTE + defaultDuration),
    allDay,
  }
}
