import type { IRecurrence } from '@arktikum/calendar-core'

import assert from 'node:assert/strict'
import { describe, test } from 'vitest'

import { formatRecurrence, getRecurrencePresets, isSameFrequency } from '@/utils/recurrence.ts'

const TUESDAY = new Date(2026, 0, 6)
const LAST_THURSDAY = new Date(2026, 0, 29)

describe('formatRecurrence', () => {
  test.each<[IRecurrence, string]>([
    [{ frequency: 'daily', interval: 1 }, 'Every day'],
    [{ frequency: 'daily', interval: 3 }, 'Every 3 days'],
    [{ frequency: 'weekly', interval: 1 }, 'Every week on Tuesday'],
    [{ frequency: 'weekly', interval: 2, weekdays: [3, 1] }, 'Every 2 weeks on Mon, Wed'],
    [{ frequency: 'weekly', interval: 1, weekdays: [1, 2, 3, 4, 5] }, 'Every weekday'],
    [{ frequency: 'monthly', interval: 1 }, 'Every month on day 6'],
    [{ frequency: 'monthly', interval: 1, weekOfMonth: 1 }, 'Every month on the first Tuesday'],
    [{ frequency: 'yearly', interval: 1 }, 'Every year on Jan 6'],
    [{ frequency: 'daily', interval: 1, until: new Date(2026, 2, 31) }, 'Every day until Mar 31, 2026'],
    [{ frequency: 'daily', interval: 1, count: 10 }, 'Every day, 10 times'],
  ])('should describe %o', (recurrence, expected) => {
    assert.equal(formatRecurrence(recurrence, TUESDAY), expected)
  })
})

describe('getRecurrencePresets', () => {
  test('should describe the date', () => {
    const presets = getRecurrencePresets(TUESDAY).map((preset) => formatRecurrence(preset, TUESDAY))

    assert.deepEqual(presets, [
      'Every day',
      'Every weekday',
      'Every week on Tuesday',
      'Every month on day 6',
      'Every month on the first Tuesday',
      'Every year on Jan 6',
    ])
  })

  test('should offer the last weekday of the month', () => {
    const monthly = getRecurrencePresets(LAST_THURSDAY)
      .filter(({ frequency }) => frequency === 'monthly')
      .map((preset) => formatRecurrence(preset, LAST_THURSDAY))

    assert.deepEqual(monthly, ['Every month on day 29', 'Every month on the last Thursday'])
  })

  test('should offer both the fourth and the last weekday when they are the same day', () => {
    const fourthAndLast = new Date(2026, 1, 24)
    const weeks = getRecurrencePresets(fourthAndLast).map(({ weekOfMonth }) => weekOfMonth)

    assert.deepEqual(
      weeks.filter((week) => week !== undefined),
      [4, -1]
    )
  })
})

describe('isSameFrequency', () => {
  test('should ignore the end of the recurrence and the order of weekdays', () => {
    const recurrence: IRecurrence = { frequency: 'weekly', interval: 1, weekdays: [2, 1] }

    assert.ok(isSameFrequency(recurrence, { ...recurrence, weekdays: [1, 2], count: 5 }, TUESDAY))
    assert.ok(!isSameFrequency(recurrence, { ...recurrence, weekdays: [1, 3] }, TUESDAY))
    assert.ok(!isSameFrequency(recurrence, { ...recurrence, interval: 2 }, TUESDAY))
  })

  test('should use the weekday of the event when there are no weekdays', () => {
    const recurrence: IRecurrence = { frequency: 'weekly', interval: 1 }

    assert.ok(isSameFrequency(recurrence, { ...recurrence, weekdays: [2] }, TUESDAY))
  })
})
