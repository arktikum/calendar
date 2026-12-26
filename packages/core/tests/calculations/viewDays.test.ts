import assert from 'node:assert/strict'
import { describe, test } from 'vitest'

import type { CalendarView, ICalendarConfig } from '@/types/index.ts'

import { getMonthWeeks, getViewDays, shiftDate } from '@/calculations/viewDays.ts'
import { DEFAULT_CALENDAR_CONFIG } from '@/types/index.ts'
import { parseDate, toDateString } from '@/utils/date.ts'

const viewDays = (view: CalendarView, date: string, config: Partial<ICalendarConfig> = {}) =>
  getViewDays(view, parseDate(date), { ...DEFAULT_CALENDAR_CONFIG, ...config }).map(toDateString)

describe('getViewDays', () => {
  test('should show the week with the date', () => {
    const days = viewDays('week', '2026-01-08')

    assert.equal(days.length, 7)
    assert.deepEqual([days[0], days[6]], ['2026-01-05', '2026-01-11'])
  })

  test('should start weeks on the configured weekday', () => {
    assert.equal(viewDays('week', '2026-01-08', { weekStartsOn: 0 })[0], '2026-01-04')
    assert.equal(viewDays('week', '2026-01-08', { weekStartsOn: 6 })[0], '2026-01-03')
  })

  test('should hide weekends', () => {
    assert.deepEqual(viewDays('week', '2026-01-08', { showWeekends: false }), [
      '2026-01-05',
      '2026-01-06',
      '2026-01-07',
      '2026-01-08',
      '2026-01-09',
    ])
  })

  test('should fill the weeks of the month with the neighbouring days', () => {
    const days = viewDays('month', '2026-01-15')

    assert.equal(days.length, 5 * 7)
    assert.deepEqual([days[0], days.at(-1)], ['2025-12-29', '2026-02-01'])
  })

  test('should show the agenda from the date', () => {
    const days = viewDays('agenda', '2026-01-15', { agendaDays: 14 })

    assert.deepEqual([days[0], days.at(-1)], ['2026-01-15', '2026-01-28'])
  })
})

describe('getMonthWeeks', () => {
  test('should have as many weeks as the month needs', () => {
    const countWeeks = (date: string) => getMonthWeeks(parseDate(date), DEFAULT_CALENDAR_CONFIG).length

    assert.equal(countWeeks('2027-02-10'), 4)
    assert.equal(countWeeks('2026-01-10'), 5)
    assert.equal(countWeeks('2026-08-10'), 6)
  })

  test('should skip a week that has only a weekend of the month', () => {
    // August 2026 starts on Saturday
    const weeks = getMonthWeeks(parseDate('2026-08-10'), { ...DEFAULT_CALENDAR_CONFIG, showWeekends: false })

    assert.equal(toDateString(weeks[0]![0]!), '2026-08-03')
  })
})

describe('shiftDate', () => {
  const shift = (view: CalendarView, date: string, steps: number) =>
    toDateString(shiftDate(view, parseDate(date), steps, DEFAULT_CALENDAR_CONFIG))

  test('should move by the length of the view', () => {
    assert.equal(shift('day', '2026-01-31', 1), '2026-02-01')
    assert.equal(shift('week', '2026-01-31', -1), '2026-01-24')
    assert.equal(shift('agenda', '2026-01-01', 1), '2026-01-31')
  })

  test('should never skip a short month', () => {
    assert.equal(shift('month', '2026-01-31', 1), '2026-02-28')
    assert.equal(shift('month', '2026-03-31', -1), '2026-02-28')
  })
})
