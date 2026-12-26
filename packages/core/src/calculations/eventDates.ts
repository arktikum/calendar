/**
 * Changes of event dates with drag and drop.
 * Everything is calculated in local time, so an event at 10:00 stays at 10:00 when daylight saving begins or ends.
 */

import type { EventEdge, ICalendarConfig, IEventDates, ISlot } from '@/types/index.ts'

import {
  addDays,
  addMinutes,
  differenceInDays,
  getLastDay,
  getMinuteOfDay,
  MINUTES_PER_DAY,
  setMinuteOfDay,
} from '@/utils/date.ts'

type DurationConfig = Pick<ICalendarConfig, 'defaultDuration' | 'snapMinutes'>

/** It's hard to hit an exact time with a click, so new events start at the nearest half an hour */
const CLICK_STEP_MINUTES = 30

/** Dates of an event created with a click */
export function getDatesAt({ day, minute }: ISlot, { defaultDuration }: DurationConfig): IEventDates {
  if (minute === null) return createAllDayDates(day, day)

  const startMinute = Math.floor(minute / CLICK_STEP_MINUTES) * CLICK_STEP_MINUTES
  return createTimedDates(day, startMinute, defaultDuration)
}

/** Dates of an event created by dragging from one slot to another, in any direction */
export function getDatesBetween(from: ISlot, to: ISlot, { snapMinutes }: DurationConfig): IEventDates {
  if (from.minute === null) return createAllDayDates(from.day, to.day)

  const toMinute = to.minute ?? from.minute
  const startMinute = Math.floor(Math.min(from.minute, toMinute) / snapMinutes) * snapMinutes
  const endMinute = Math.ceil(Math.max(from.minute, toMinute) / snapMinutes) * snapMinutes
  return createTimedDates(from.day, startMinute, Math.max(endMinute - startMinute, snapMinutes))
}

/** An event becomes all-day or timed when it is dragged between the time grid and whole days */
export function moveDates(dates: IEventDates, from: ISlot, to: ISlot, config: DurationConfig): IEventDates {
  if (to.minute === null) {
    return from.minute === null
      ? moveByDays(dates, differenceInDays(from.day, to.day))
      : createAllDayDates(to.day, to.day)
  }

  if (from.minute === null) {
    const length = dates.allDay ? config.defaultDuration : getLengthInMinutes(dates)
    return createTimedDates(to.day, snap(to.minute, config), length)
  }

  const startMinute = snap(getMinuteOfDay(dates.startDate) + to.minute - from.minute, config)
  // An event over several days may be dragged by any of them
  const daysFromStart = differenceInDays(dates.startDate, from.day)
  return createTimedDates(addDays(to.day, -daysFromStart), Math.max(startMinute, 0), getLengthInMinutes(dates))
}

/** An event always keeps some length: one day when it is all-day, one step of the time grid otherwise */
export function resizeDates(dates: IEventDates, edge: EventEdge, { day, minute }: ISlot, config: DurationConfig) {
  const { startDate, endDate, allDay } = dates
  const isTimeChanged = !allDay && minute !== null
  const addMinLength = (date: Date, sign: 1 | -1) =>
    allDay ? addDays(date, sign) : addMinutes(date, sign * config.snapMinutes)

  if (edge === 'start') {
    const start = isTimeChanged
      ? setMinuteOfDay(day, snap(minute, config))
      : addDays(startDate, differenceInDays(startDate, day))
    const latest = addMinLength(endDate, -1)
    return { ...dates, startDate: start < latest ? start : latest }
  }

  const end = isTimeChanged
    ? setMinuteOfDay(day, snap(minute, config))
    : addDays(endDate, differenceInDays(getLastDay(dates), day))
  const earliest = addMinLength(startDate, 1)
  return { ...dates, endDate: end > earliest ? end : earliest }
}

function createAllDayDates(dayA: Date, dayB: Date): IEventDates {
  const [firstDay, lastDay] = dayA < dayB ? [dayA, dayB] : [dayB, dayA]
  return { startDate: firstDay, endDate: addDays(lastDay, 1), allDay: true }
}

function createTimedDates(day: Date, startMinute: number, length: number): IEventDates {
  return {
    startDate: setMinuteOfDay(day, startMinute),
    endDate: setMinuteOfDay(day, startMinute + length),
    allDay: false,
  }
}

function moveByDays(dates: IEventDates, days: number): IEventDates {
  return { ...dates, startDate: addDays(dates.startDate, days), endDate: addDays(dates.endDate, days) }
}

function getLengthInMinutes({ startDate, endDate }: IEventDates): number {
  return differenceInDays(startDate, endDate) * MINUTES_PER_DAY + getMinuteOfDay(endDate) - getMinuteOfDay(startDate)
}

function snap(minute: number, { snapMinutes }: DurationConfig): number {
  return Math.round(minute / snapMinutes) * snapMinutes
}
