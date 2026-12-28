import type { IEventDates } from '@arktikum/calendar-core'

import assert from 'node:assert/strict'
import { describe, test } from 'vitest'

import { changeAllDay, changeEnd, changeStart } from '@/utils/editDates.ts'

function timed(startDate: string, endDate: string): IEventDates {
  return { startDate: new Date(startDate), endDate: new Date(endDate), allDay: false }
}

function allDay(startDate: string, endDate: string): IEventDates {
  return { startDate: new Date(`${startDate}T00:00`), endDate: new Date(`${endDate}T00:00`), allDay: true }
}

describe('changeStart', () => {
  test('should keep the length of the event', () => {
    assert.deepEqual(
      changeStart(timed('2026-01-05T10:00', '2026-01-05T11:30'), new Date('2026-01-07T09:05')),
      timed('2026-01-07T09:05', '2026-01-07T10:35')
    )
    assert.deepEqual(
      changeStart(allDay('2026-01-05', '2026-01-08'), new Date('2026-02-01T00:00')),
      allDay('2026-02-01', '2026-02-04')
    )
  })
})

describe('changeEnd', () => {
  const dates = timed('2026-01-05T22:00', '2026-01-05T23:00')

  test('should change the end', () => {
    assert.deepEqual(changeEnd(dates, new Date('2026-01-05T23:45')), timed('2026-01-05T22:00', '2026-01-05T23:45'))
  })

  test('should move the end to the next day when the time is before the start', () => {
    assert.deepEqual(changeEnd(dates, new Date('2026-01-05T02:00')), timed('2026-01-05T22:00', '2026-01-06T02:00'))
  })

  test('should not let the event end before the day when it starts', () => {
    assert.deepEqual(changeEnd(dates, new Date('2026-01-02T23:00')), dates)
  })

  test('should include the last day of an all-day event', () => {
    const conference = allDay('2026-01-05', '2026-01-06')

    assert.deepEqual(changeEnd(conference, new Date('2026-01-07T00:00')), allDay('2026-01-05', '2026-01-08'))
    assert.deepEqual(changeEnd(conference, new Date('2026-01-01T00:00')), conference)
  })
})

describe('changeAllDay', () => {
  const config = { defaultDuration: 60 }

  test('should cover all days of a timed event', () => {
    assert.deepEqual(
      changeAllDay(timed('2026-01-05T22:00', '2026-01-06T02:00'), true, config),
      allDay('2026-01-05', '2026-01-07')
    )
  })

  test('should have the default length when the event is not resizable', () => {
    assert.deepEqual(
      changeAllDay(timed('2026-01-05T22:00', '2026-01-06T02:00'), true, config, false),
      allDay('2026-01-05', '2026-01-06')
    )
    assert.deepEqual(
      changeAllDay(allDay('2026-01-05', '2026-01-08'), false, config, false),
      timed('2026-01-05T09:00', '2026-01-05T10:00')
    )
  })

  test('should start in the morning when the event gets a time', () => {
    assert.deepEqual(
      changeAllDay(allDay('2026-01-05', '2026-01-06'), false, config),
      timed('2026-01-05T09:00', '2026-01-05T10:00')
    )
  })
})
