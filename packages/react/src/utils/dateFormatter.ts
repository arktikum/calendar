import type { CalendarView, ICalendarConfig, IEventDates } from '@arktikum/calendar-core'

import { getLastDay, sameDay } from '@arktikum/calendar-core'

export type WeekdayWidth = 'long' | 'short' | 'narrow'

export interface DateFormatter {
  /** Label of the time axis */
  hour(date: Date): string
  time(date: Date): string
  timeRange(dates: IEventDates): string
  weekday(date: Date, width: WeekdayWidth): string
  month(date: Date): string
  shortMonth(date: Date): string
  monthDay(date: Date): string
  date(date: Date): string
  fullDate(date: Date): string
  /** Dates of an event together with its time */
  eventDates(dates: IEventDates): string
  /** What the calendar currently shows */
  title(view: CalendarView, date: Date, visibleDays: readonly Date[]): string
}

type FormatConfig = Pick<ICalendarConfig, 'hour12' | 'locale'>

const formatters = new Map<string, DateFormatter>()

/** Formats are slow to create, so they are shared between all components */
export function getDateFormatter({ locale, hour12 }: FormatConfig): DateFormatter {
  const key = `${locale} ${hour12}`
  const formatter = formatters.get(key) ?? createDateFormatter({ locale, hour12 })
  formatters.set(key, formatter)
  return formatter
}

function createDateFormatter({ locale, hour12 }: FormatConfig): DateFormatter {
  const create = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options)

  const fullTime = create({ hour: 'numeric', minute: '2-digit', hour12 })
  const shortTime = create({ hour: 'numeric', hour12 })
  const isHour12 = fullTime.resolvedOptions().hour12 === true

  const weekdays = {
    long: create({ weekday: 'long' }),
    short: create({ weekday: 'short' }),
    narrow: create({ weekday: 'narrow' }),
  }
  const month = create({ month: 'long', year: 'numeric' })
  const shortMonth = create({ month: 'short' })
  const monthDay = create({ month: 'short', day: 'numeric' })
  const date = create({ month: 'short', day: 'numeric', year: 'numeric' })
  const fullDate = create({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  const weekdayDate = create({ weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })

  // "10 AM" is easier to read than "10:00 AM"
  const getTimeFormat = (...dates: Date[]) =>
    isHour12 && dates.every((value) => value.getMinutes() === 0) ? shortTime : fullTime
  const formatTime = (value: Date) => getTimeFormat(value).format(value)
  const formatTimeRange = ({ startDate, endDate }: IEventDates) => {
    // "1 – 4 PM" instead of "1 PM – 4 PM". A range over several days would contain the dates too
    if (isHour12 && sameDay(startDate, endDate)) {
      return getTimeFormat(startDate, endDate).formatRange(startDate, endDate)
    }
    return startDate < endDate ? `${formatTime(startDate)} – ${formatTime(endDate)}` : formatTime(startDate)
  }

  return {
    hour: formatTime,
    time: formatTime,
    timeRange: formatTimeRange,
    weekday: (value, width) => weekdays[width].format(value),
    month: (value) => month.format(value),
    shortMonth: (value) => shortMonth.format(value),
    monthDay: (value) => monthDay.format(value),
    date: (value) => date.format(value),
    fullDate: (value) => fullDate.format(value),
    eventDates: (dates) => {
      const { startDate, endDate, allDay } = dates
      if (allDay) return weekdayDate.formatRange(startDate, getLastDay(dates))
      return sameDay(startDate, getLastDay(dates))
        ? `${weekdayDate.format(startDate)}, ${formatTimeRange(dates)}`
        : `${weekdayDate.format(startDate)}, ${formatTime(startDate)} – ${weekdayDate.format(endDate)}, ${formatTime(endDate)}`
    },
    title: (view, current, visibleDays) => {
      const firstDay = visibleDays[0] ?? current
      const lastDay = visibleDays.at(-1) ?? current
      switch (view) {
        case 'day':
          return fullDate.format(current)
        case 'week':
          return month.formatRange(firstDay, lastDay)
        case 'month':
          return month.format(current)
        case 'agenda':
          return date.formatRange(firstDay, lastDay)
      }
    },
  }
}
