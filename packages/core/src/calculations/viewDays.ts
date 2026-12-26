import type { CalendarView, ICalendarConfig } from '@/types/index.ts'

import { addDays, addMonths, DAYS_PER_WEEK, startOfDay, startOfMonth, startOfWeek } from '@/utils/date.ts'

export function getViewDays(view: CalendarView, date: Date, config: ICalendarConfig): Date[] {
  switch (view) {
    case 'day':
      return [startOfDay(date)]
    case 'week':
      return getWeekDays(date, config)
    case 'month':
      return getMonthWeeks(date, config).flat()
    case 'agenda':
      return Array.from({ length: config.agendaDays }, (_, index) => addDays(startOfDay(date), index))
  }
}

/** Weeks of the month view. The first and the last one may include days of the neighbouring months */
export function getMonthWeeks(date: Date, config: ICalendarConfig): Date[][] {
  const weeks: Date[][] = []
  const nextMonth = addMonths(startOfMonth(date), 1)
  for (
    let weekStart = startOfWeek(startOfMonth(date), config.weekStartsOn);
    weekStart < nextMonth;
    weekStart = addDays(weekStart, DAYS_PER_WEEK)
  ) {
    const days = getWeekDays(weekStart, config)
    // Without weekends, nothing is left of the month in a week when the month starts on Saturday
    if (days.some((day) => day.getMonth() === date.getMonth())) {
      weeks.push(days)
    }
  }
  return weeks
}

export function shiftDate(view: CalendarView, date: Date, steps: number, config: ICalendarConfig): Date {
  switch (view) {
    case 'day':
      return addDays(date, steps)
    case 'week':
      return addDays(date, steps * DAYS_PER_WEEK)
    case 'month':
      return addMonths(date, steps)
    case 'agenda':
      return addDays(date, steps * config.agendaDays)
  }
}

function getWeekDays(date: Date, { weekStartsOn, showWeekends }: ICalendarConfig): Date[] {
  const weekStart = startOfWeek(date, weekStartsOn)
  const days = Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(weekStart, index))
  return showWeekends ? days : days.filter((day) => !isWeekend(day))
}

function isWeekend(date: Date): boolean {
  return date.getDay() === 0 || date.getDay() === 6
}
