import type { IEventDates } from '@arktikum/calendar-core'

import assert from 'node:assert/strict'
import { describe, test } from 'vitest'

import { getDateFormatter } from '@/utils/dateFormatter.ts'

const american = getDateFormatter({ locale: 'en-US' })
const german = getDateFormatter({ locale: 'de-DE' })

function timed(startDate: string, endDate: string): IEventDates {
  return { startDate: new Date(startDate), endDate: new Date(endDate), allDay: false }
}

function allDay(startDate: string, endDate: string): IEventDates {
  return { startDate: new Date(`${startDate}T00:00`), endDate: new Date(`${endDate}T00:00`), allDay: true }
}

/** Different versions of the browser put different kinds of spaces around the dash and before "AM" */
function normalize(text: string): string {
  return text.replace(/\s/g, ' ')
}

describe('getDateFormatter', () => {
  test('should return the same formatter for the same settings', () => {
    assert.equal(getDateFormatter({ locale: 'en-US' }), american)
    assert.notEqual(getDateFormatter({ locale: 'en-US', hour12: false }), american)
  })

  test('should skip zero minutes only in the 12-hour format', () => {
    const [ten, halfPastTen] = [new Date('2026-01-05T10:00'), new Date('2026-01-05T10:30')]

    assert.equal(normalize(american.time(ten)), '10 AM')
    assert.equal(normalize(american.time(halfPastTen)), '10:30 AM')
    assert.equal(german.time(ten), '10:00')
  })

  test.each([
    ['2026-01-05T13:00', '2026-01-05T16:00', '1 – 4 PM', '13:00 – 16:00'],
    ['2026-01-05T10:00', '2026-01-05T11:30', '10:00 – 11:30 AM', '10:00 – 11:30'],
    ['2026-01-05T11:00', '2026-01-05T12:00', '11 AM – 12 PM', '11:00 – 12:00'],
    ['2026-01-05T22:00', '2026-01-06T10:00', '10 PM – 10 AM', '22:00 – 10:00'],
    ['2026-01-05T10:00', '2026-01-05T10:00', '10 AM', '10:00'],
  ])('should format the time from %s to %s', (startDate, endDate, expectedAmerican, expectedGerman) => {
    const dates = timed(startDate, endDate)

    assert.equal(normalize(american.timeRange(dates)), expectedAmerican)
    assert.equal(normalize(german.timeRange(dates)), expectedGerman)
  })

  test('should format the dates of an event', () => {
    const format = (dates: IEventDates) => normalize(american.eventDates(dates))

    assert.equal(format(timed('2026-01-05T10:00', '2026-01-05T11:00')), 'Mon, Jan 5, 2026, 10 – 11 AM')
    assert.equal(
      format(timed('2026-01-05T22:00', '2026-01-07T08:00')),
      'Mon, Jan 5, 2026, 10 PM – Wed, Jan 7, 2026, 8 AM'
    )
    assert.equal(format(allDay('2026-01-05', '2026-01-06')), 'Mon, Jan 5, 2026')
    assert.equal(format(allDay('2026-01-05', '2026-01-08')), 'Mon, Jan 5 – Wed, Jan 7, 2026')
  })

  test('should format the title of each view', () => {
    const date = new Date(2026, 0, 28)
    const week = [new Date(2026, 0, 26), new Date(2026, 1, 1)]
    const title = (...args: Parameters<typeof american.title>) => normalize(american.title(...args))

    assert.equal(title('day', date, [date]), 'Wednesday, January 28, 2026')
    assert.equal(title('week', date, week), 'January – February 2026')
    assert.equal(title('week', date, [date]), 'January 2026')
    assert.equal(title('month', date, week), 'January 2026')
    assert.equal(title('agenda', date, week), 'Jan 26 – Feb 1, 2026')
  })
})
