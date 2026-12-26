import { event, toLocalString } from '@tests/helpers/events.ts'
import assert from 'node:assert/strict'
import { describe, test } from 'vitest'

import type { IEventInput } from '@/types/index.ts'

import { applyUpdates, createEvent } from '@/core/calendarEvent.ts'
import { toDateString } from '@/utils/date.ts'

describe('createEvent', () => {
  test('should be an all-day event when the start has no time', () => {
    const { allDay, startDate, endDate } = event({ startDate: '2026-01-05' })

    assert.equal(allDay, true)
    assert.equal(toLocalString(startDate), '2026-01-05T00:00')
    assert.equal(toLocalString(endDate), '2026-01-06T00:00')
  })

  test('should last an hour by default when the start has a time', () => {
    const { allDay, endDate } = event({ startDate: '2026-01-05T10:00' })

    assert.equal(allDay, false)
    assert.equal(toLocalString(endDate), '2026-01-05T11:00')
  })

  test('should take whole days for an all-day event', () => {
    const { startDate, endDate } = event({
      startDate: '2026-01-05T10:00',
      endDate: '2026-01-06T12:00',
      allDay: true,
    })

    assert.equal(toLocalString(startDate), '2026-01-05T00:00')
    assert.equal(toLocalString(endDate), '2026-01-07T00:00')
  })

  test('should never end before the start', () => {
    const timed = event({ startDate: '2026-01-05T10:00', endDate: '2026-01-05T09:00' })
    const allDay = event({ startDate: '2026-01-05', endDate: '2026-01-05' })

    assert.equal(toLocalString(timed.endDate), '2026-01-05T10:00')
    assert.equal(toLocalString(allDay.endDate), '2026-01-06T00:00')
  })

  test('should reject invalid dates', () => {
    assert.throws(() => event({ startDate: 'tomorrow' }), /Invalid date value/)
  })

  test.each<[string, Partial<IEventInput['recurrence']>]>([
    ['zero interval', { interval: 0 }],
    ['fractional interval', { interval: 1.5 }],
    ['huge interval', { interval: 1_000_000 }],
    ['unknown weekday', { weekdays: [1, 7] }],
    ['unknown week of month', { weekOfMonth: 0 }],
  ])('should reject a recurrence with %s', (_, recurrence) => {
    assert.throws(
      () => event({ startDate: '2026-01-05', recurrence: { frequency: 'weekly', ...recurrence } }),
      /Recurrence/
    )
  })

  test.each<[string, IEventInput['recurrence'], string]>([
    ['the start', { frequency: 'daily', until: '2026-01-01' }, '2026-01-05'],
    ['the first weekday', { frequency: 'weekly', weekdays: [3], until: '2026-01-06' }, '2026-01-07'],
  ])('should not stop repeating before %s', (_, recurrence, until) => {
    const recurring = event({ startDate: '2026-01-05', recurrence })

    assert.equal(toDateString(recurring.recurrence!.until!), until)
  })
})

describe('applyUpdates', () => {
  const meeting = createEvent('meeting', {
    name: 'Meeting',
    startDate: '2026-01-05T10:00',
    endDate: '2026-01-05T11:30',
    categoryId: 'work',
    location: 'Room 1',
  })

  test('should keep the omitted fields and clear the fields set to null', () => {
    const updated = applyUpdates(meeting, { name: 'Call', location: null })

    assert.deepEqual(updated, { ...meeting, name: 'Call', location: undefined })
  })

  test('should turn an event into an all-day one', () => {
    const updated = applyUpdates(meeting, { allDay: true })

    assert.equal(toLocalString(updated.startDate), '2026-01-05T00:00')
    assert.equal(toLocalString(updated.endDate), '2026-01-06T00:00')
  })

  test('should move the recurrence together with the event', () => {
    const weekly = event({
      startDate: '2026-01-05',
      recurrence: { frequency: 'weekly', weekdays: [1, 6], until: '2026-02-28', excludedDates: ['2026-01-10'] },
    })

    const { recurrence } = applyUpdates(weekly, { startDate: '2026-01-06', endDate: '2026-01-07' })

    assert.deepEqual(recurrence?.weekdays, [2, 0])
    assert.equal(toDateString(recurrence!.until!), '2026-03-01')
    assert.deepEqual(recurrence?.excludedDates?.map(toDateString), ['2026-01-11'])
  })

  test('should keep the last week of the month when the event is still in it', () => {
    const recurrence = { frequency: 'monthly', weekOfMonth: -1 } as const
    const monthly = event({ startDate: '2026-01-26', recurrence })

    const inLastWeek = applyUpdates(monthly, { startDate: '2026-01-28', endDate: '2026-01-29' })
    const inThirdWeek = applyUpdates(monthly, { startDate: '2026-01-20', endDate: '2026-01-21' })

    assert.equal(inLastWeek.recurrence?.weekOfMonth, -1)
    assert.equal(inThirdWeek.recurrence?.weekOfMonth, 3)
  })

  test('should set and remove the recurrence', () => {
    const recurring = applyUpdates(meeting, { recurrence: { frequency: 'daily' } })

    assert.equal(recurring.recurrence?.interval, 1)
    assert.equal(applyUpdates(recurring, { recurrence: null }).recurrence, undefined)
  })
})
