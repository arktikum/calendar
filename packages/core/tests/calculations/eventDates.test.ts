import { toLocalString } from '@tests/helpers/events.ts'
import assert from 'node:assert/strict'
import { describe, test } from 'vitest'

import type { IEventDates, ISlot } from '@/types/index.ts'

import { getDatesAt, getDatesBetween, moveDates, resizeDates } from '@/calculations/eventDates.ts'
import { DEFAULT_CALENDAR_CONFIG as CONFIG } from '@/types/index.ts'
import { parseDate } from '@/utils/date.ts'

const timed = (startDate: string, endDate: string): IEventDates => ({
  startDate: parseDate(startDate),
  endDate: parseDate(endDate),
  allDay: false,
})

const allDay = (startDate: string, endDate: string): IEventDates => ({ ...timed(startDate, endDate), allDay: true })

/** The slot of a whole day, or of a moment when the time is given */
const slot = (day: string, time?: string): ISlot => {
  const [hours, minutes] = time?.split(':').map(Number) ?? []
  return { day: parseDate(day), minute: hours === undefined ? null : hours * 60 + (minutes ?? 0) }
}

const assertDates = (actual: IEventDates, expected: IEventDates) => {
  const format = ({ startDate, endDate, allDay }: IEventDates) => [
    toLocalString(startDate),
    toLocalString(endDate),
    allDay,
  ]
  assert.deepEqual(format(actual), format(expected))
}

describe('getDatesAt', () => {
  test('should create an all-day event on a whole day', () => {
    assertDates(getDatesAt(slot('2026-01-05'), CONFIG), allDay('2026-01-05', '2026-01-06'))
  })

  test('should start at the hour or in the middle of it', () => {
    assertDates(getDatesAt(slot('2026-01-05', '10:20'), CONFIG), timed('2026-01-05T10:00', '2026-01-05T11:00'))
    assertDates(getDatesAt(slot('2026-01-05', '10:50'), CONFIG), timed('2026-01-05T10:30', '2026-01-05T11:30'))
  })
})

describe('getDatesBetween', () => {
  test('should cover both days in any direction', () => {
    const expected = allDay('2026-01-05', '2026-01-08')

    assertDates(getDatesBetween(slot('2026-01-05'), slot('2026-01-07'), CONFIG), expected)
    assertDates(getDatesBetween(slot('2026-01-07'), slot('2026-01-05'), CONFIG), expected)
  })

  test('should cover both moments in any direction', () => {
    const expected = timed('2026-01-05T10:00', '2026-01-05T11:30')

    assertDates(getDatesBetween(slot('2026-01-05', '10:05'), slot('2026-01-05', '11:20'), CONFIG), expected)
    assertDates(getDatesBetween(slot('2026-01-05', '11:20'), slot('2026-01-05', '10:05'), CONFIG), expected)
  })

  test('should stay on the first day of the time grid', () => {
    const from = slot('2026-01-05', '10:00')
    const expected = timed('2026-01-05T10:00', '2026-01-05T11:00')

    assertDates(getDatesBetween(from, slot('2026-01-07', '11:00'), CONFIG), expected)
  })
})

describe('moveDates', () => {
  const meeting = timed('2026-01-05T10:00', '2026-01-05T11:30')
  const trip = allDay('2026-01-05', '2026-01-08')

  test('should move by days and keep the time', () => {
    assertDates(
      moveDates(meeting, slot('2026-01-05'), slot('2026-01-08'), CONFIG),
      timed('2026-01-08T10:00', '2026-01-08T11:30')
    )
    assertDates(moveDates(trip, slot('2026-01-07'), slot('2026-01-06'), CONFIG), allDay('2026-01-04', '2026-01-07'))
  })

  test('should keep the local time when daylight saving begins', () => {
    assertDates(
      moveDates(timed('2026-03-07T10:00', '2026-03-07T11:00'), slot('2026-03-07'), slot('2026-03-08'), CONFIG),
      timed('2026-03-08T10:00', '2026-03-08T11:00')
    )
  })

  test('should move in the time grid by the same distance as the pointer', () => {
    assertDates(
      moveDates(meeting, slot('2026-01-05', '11:00'), slot('2026-01-06', '12:10'), CONFIG),
      timed('2026-01-06T11:15', '2026-01-06T12:45')
    )
  })

  test('should not leave the day through the top of the time grid', () => {
    assertDates(
      moveDates(meeting, slot('2026-01-05', '11:00'), slot('2026-01-05', '0:10'), CONFIG),
      timed('2026-01-05T00:00', '2026-01-05T01:30')
    )
  })

  test('should move an overnight event by its second day', () => {
    assertDates(
      moveDates(
        timed('2026-01-05T22:00', '2026-01-06T02:00'),
        slot('2026-01-06', '1:00'),
        slot('2026-01-08', '2:00'),
        CONFIG
      ),
      timed('2026-01-07T23:00', '2026-01-08T03:00')
    )
  })

  test('should turn an all-day event into a timed one and back', () => {
    assertDates(
      moveDates(trip, slot('2026-01-05'), slot('2026-01-06', '9:10'), CONFIG),
      timed('2026-01-06T09:15', '2026-01-06T10:15')
    )
    assertDates(
      moveDates(meeting, slot('2026-01-05', '10:00'), slot('2026-01-06'), CONFIG),
      allDay('2026-01-06', '2026-01-07')
    )
  })
})

describe('resizeDates', () => {
  const meeting = timed('2026-01-05T10:00', '2026-01-05T11:00')
  const trip = allDay('2026-01-05', '2026-01-08')
  const party = timed('2026-01-05T20:00', '2026-01-07T00:00')

  test('should change the time of one edge', () => {
    assertDates(
      resizeDates(meeting, 'end', slot('2026-01-05', '12:25'), CONFIG),
      timed('2026-01-05T10:00', '2026-01-05T12:30')
    )
    assertDates(
      resizeDates(meeting, 'start', slot('2026-01-05', '9:00'), CONFIG),
      timed('2026-01-05T09:00', '2026-01-05T11:00')
    )
  })

  test('should include the day under the pointer', () => {
    assertDates(resizeDates(trip, 'end', slot('2026-01-09'), CONFIG), allDay('2026-01-05', '2026-01-10'))
    assertDates(resizeDates(trip, 'start', slot('2026-01-03'), CONFIG), allDay('2026-01-03', '2026-01-08'))
    assertDates(resizeDates(party, 'end', slot('2026-01-08'), CONFIG), timed('2026-01-05T20:00', '2026-01-09T00:00'))
  })

  test('should keep the minimum length', () => {
    assertDates(
      resizeDates(meeting, 'end', slot('2026-01-05', '8:00'), CONFIG),
      timed('2026-01-05T10:00', '2026-01-05T10:15')
    )
    assertDates(
      resizeDates(meeting, 'start', slot('2026-01-05', '12:00'), CONFIG),
      timed('2026-01-05T10:45', '2026-01-05T11:00')
    )
    assertDates(resizeDates(trip, 'end', slot('2026-01-01'), CONFIG), allDay('2026-01-05', '2026-01-06'))
    assertDates(resizeDates(trip, 'start', slot('2026-01-20'), CONFIG), allDay('2026-01-07', '2026-01-08'))
  })
})
