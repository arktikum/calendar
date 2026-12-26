import { event, range, startDays, toLocalString } from '@tests/helpers/events.ts'
import assert from 'node:assert/strict'
import { describe, test } from 'vitest'

import { getEventOccurrences } from '@/calculations/occurrences.ts'

describe('getEventOccurrences', () => {
  describe('without recurrence', () => {
    test('should include an event that lasts at any moment of the range', () => {
      const trip = event({ startDate: '2026-01-05', endDate: '2026-01-08' })

      assert.equal(getEventOccurrences(trip, range('2026-01-07', '2026-01-10')).length, 1)
      assert.equal(getEventOccurrences(trip, range('2026-01-08', '2026-01-10')).length, 0)
      assert.equal(getEventOccurrences(trip, range('2026-01-01', '2026-01-05')).length, 0)
    })

    test('should include a moment without a duration on its own day only', () => {
      const reminder = event({ startDate: '2026-01-05T00:00', endDate: '2026-01-05T00:00' })

      assert.equal(getEventOccurrences(reminder, range('2026-01-05', '2026-01-06')).length, 1)
      assert.equal(getEventOccurrences(reminder, range('2026-01-04', '2026-01-05')).length, 0)
    })

    test('should keep the id when the event moves', () => {
      const [before] = getEventOccurrences(event({ startDate: '2026-01-05' }), range('2026-01-01', '2026-02-01'))
      const [after] = getEventOccurrences(event({ startDate: '2026-01-06' }), range('2026-01-01', '2026-02-01'))

      assert.equal(before?.id, after?.id)
    })
  })

  describe('daily', () => {
    test('should repeat every day', () => {
      const daily = event({ startDate: '2026-01-05', recurrence: { frequency: 'daily' } })

      assert.deepEqual(startDays(daily, '2026-01-01', '2026-01-08'), ['2026-01-05', '2026-01-06', '2026-01-07'])
    })

    test('should keep the interval far from the start', () => {
      const daily = event({ startDate: '2020-01-01', recurrence: { frequency: 'daily', interval: 3 } })

      // January 2 is 2193 days after the start, which is divisible by 3
      assert.deepEqual(startDays(daily, '2026-01-01', '2026-01-08'), ['2026-01-02', '2026-01-05'])
    })

    test('should stop after the last day', () => {
      const daily = event({ startDate: '2026-01-05T10:00', recurrence: { frequency: 'daily', until: '2026-01-06' } })

      assert.deepEqual(startDays(daily, '2026-01-01', '2026-02-01'), ['2026-01-05', '2026-01-06'])
    })

    test('should count occurrences from the start, including the excluded ones', () => {
      const daily = event({
        startDate: '2026-01-05',
        recurrence: { frequency: 'daily', count: 4, excludedDates: ['2026-01-06'] },
      })

      assert.deepEqual(startDays(daily, '2026-01-01', '2026-02-01'), ['2026-01-05', '2026-01-07', '2026-01-08'])
      assert.deepEqual(startDays(daily, '2026-01-08', '2026-02-01'), ['2026-01-08'])
    })
  })

  describe('weekly', () => {
    test('should repeat on the weekday of the event', () => {
      const weekly = event({ startDate: '2026-01-06', recurrence: { frequency: 'weekly' } })

      assert.deepEqual(startDays(weekly, '2026-01-01', '2026-01-21'), ['2026-01-06', '2026-01-13', '2026-01-20'])
    })

    test('should repeat on several weekdays, but not before the start', () => {
      const weekly = event({ startDate: '2026-01-07', recurrence: { frequency: 'weekly', weekdays: [1, 3, 5] } })

      assert.deepEqual(startDays(weekly, '2026-01-01', '2026-01-15'), [
        '2026-01-07',
        '2026-01-09',
        '2026-01-12',
        '2026-01-14',
      ])
    })

    test('should count weeks from Monday', () => {
      const recurrence = { frequency: 'weekly', interval: 2, weekdays: [0, 1] } as const
      const weekly = event({ startDate: '2026-01-05', recurrence })

      // Sunday January 11 belongs to the week of Monday January 5
      assert.deepEqual(startDays(weekly, '2026-01-01', '2026-01-27'), [
        '2026-01-05',
        '2026-01-11',
        '2026-01-19',
        '2026-01-25',
      ])
    })
  })

  describe('monthly', () => {
    test('should skip months without the day', () => {
      const monthly = event({ startDate: '2026-01-31', recurrence: { frequency: 'monthly' } })

      assert.deepEqual(startDays(monthly, '2026-01-01', '2026-06-01'), ['2026-01-31', '2026-03-31', '2026-05-31'])
    })

    test('should repeat on the same weekday of the month', () => {
      const recurrence = { frequency: 'monthly', weekOfMonth: 2 } as const
      const secondTuesday = event({ startDate: '2026-01-13', recurrence })

      assert.deepEqual(startDays(secondTuesday, '2026-01-01', '2026-04-01'), ['2026-01-13', '2026-02-10', '2026-03-10'])
    })

    test('should repeat on the last weekday of the month', () => {
      const recurrence = { frequency: 'monthly', weekOfMonth: -1 } as const
      const lastFriday = event({ startDate: '2026-01-30', recurrence })

      assert.deepEqual(startDays(lastFriday, '2026-01-01', '2026-04-01'), ['2026-01-30', '2026-02-27', '2026-03-27'])
    })
  })

  describe('yearly', () => {
    test('should repeat on February 29 in leap years only', () => {
      const yearly = event({ startDate: '2024-02-29', recurrence: { frequency: 'yearly' } })

      assert.deepEqual(startDays(yearly, '2024-01-01', '2033-01-01'), ['2024-02-29', '2028-02-29', '2032-02-29'])
    })
  })

  test('should include an occurrence that started before the range', () => {
    const nightFromSunday = event({
      startDate: '2026-01-04T22:00',
      endDate: '2026-01-05T06:00',
      recurrence: { frequency: 'weekly' },
    })
    const endOfMonth = event({
      startDate: '2026-01-28',
      endDate: '2026-02-04',
      recurrence: { frequency: 'monthly' },
    })

    assert.deepEqual(startDays(nightFromSunday, '2026-01-12', '2026-01-13'), ['2026-01-11'])
    assert.deepEqual(startDays(endOfMonth, '2026-03-01', '2026-03-08'), ['2026-02-28'])
  })

  test('should keep the local time when daylight saving begins and ends', () => {
    const weekly = event({
      startDate: '2026-03-01T10:00',
      endDate: '2026-03-01T11:00',
      recurrence: { frequency: 'weekly' },
    })

    const times = getEventOccurrences(weekly, range('2026-03-01', '2026-11-09')).map(({ startDate, endDate }) => [
      toLocalString(startDate).slice(11),
      toLocalString(endDate).slice(11),
    ])

    assert.equal(times.length, 37)
    assert.ok(times.every(([start, end]) => start === '10:00' && end === '11:00'))
  })

  test('should give every occurrence its own id', () => {
    const daily = event({ startDate: '2026-01-05', recurrence: { frequency: 'daily' } })
    const ids = getEventOccurrences(daily, range('2026-01-01', '2026-02-01')).map(({ id }) => id)

    assert.equal(new Set(ids).size, ids.length)
  })
})
