import assert from 'node:assert/strict'
import { beforeEach, describe, test } from 'vitest'

import type { IBoundHistory } from '@/history/index.ts'
import type { RecurrenceScope } from '@/types/index.ts'

import { CalendarController } from '@/controller/index.ts'
import { bindHistory } from '@/history/index.ts'

describe('bindHistory', () => {
  let calendar: CalendarController
  let history: IBoundHistory

  const names = () => calendar.getEvents().map(({ name }) => name)

  beforeEach(() => {
    calendar = new CalendarController({ date: '2026-01-15' })
    calendar.hydrate([
      {
        id: 'standup',
        name: 'Standup',
        startDate: '2026-01-05T10:00',
        recurrence: { frequency: 'weekly', weekdays: [1, 3] },
      },
      { id: 'lunch', name: 'Lunch', startDate: '2026-01-05T12:00', location: 'Cafe' },
    ])
    history = bindHistory(calendar)
  })

  test('should report when there is nothing to undo or redo', () => {
    assert.equal(history.back(), false)
    assert.equal(history.forward(), false)
  })

  test('should undo and redo adding events', () => {
    calendar.addEvent({ name: 'Call', startDate: '2026-01-06' })

    assert.equal(history.back(), true)
    assert.deepEqual(names(), ['Standup', 'Lunch'])
    assert.equal(history.forward(), true)
    assert.deepEqual(names(), ['Standup', 'Lunch', 'Call'])
  })

  test('should undo and redo removing events', () => {
    const lunch = calendar.getEvent('lunch')
    calendar.removeEvent('lunch')

    history.back()
    assert.deepEqual(calendar.getEvent('lunch'), lunch)
    history.forward()
    assert.equal(calendar.getEvent('lunch'), undefined)
  })

  test('should undo and redo every changed field', () => {
    const before = calendar.getEvent('lunch')
    const after = calendar.updateEvent('lunch', {
      name: 'Dinner',
      startDate: '2026-01-06',
      allDay: true,
      categoryId: 'home',
      location: null,
      recurrence: { frequency: 'daily' },
    })

    history.back()
    assert.deepEqual(calendar.getEvent('lunch'), before)
    history.forward()
    assert.deepEqual(calendar.getEvent('lunch'), after)
  })

  test('should undo moving a recurring event', () => {
    const before = calendar.getEvent('standup')
    calendar.updateEvent('standup', { startDate: '2026-01-06T10:00', endDate: '2026-01-06T11:00' })

    history.back()

    assert.deepEqual(calendar.getEvent('standup'), before)
  })

  test.each<RecurrenceScope>(['this', 'following', 'all'])('should undo a change of "%s" at once', (scope) => {
    const before = calendar.getEvents()
    const occurrence = calendar.visibleOccurrences.find(
      ({ event, startDate }) => event.id === 'standup' && startDate.getDate() === 14
    )!

    calendar.updateOccurrence(occurrence, { name: 'Demo' }, scope)
    const after = calendar.getEvents()

    history.back()
    assert.deepEqual(calendar.getEvents(), before)
    assert.equal(history.back(), false)

    history.forward()
    assert.deepEqual(calendar.getEvents(), after)
  })

  test('should not undo changes made before the events were loaded', () => {
    calendar.removeEvent('lunch')
    calendar.hydrate([{ name: 'New', startDate: '2026-01-05' }])

    assert.equal(history.back(), false)
  })

  test('should not record anything after dispose', () => {
    history.dispose()
    calendar.removeEvent('lunch')

    assert.equal(history.back(), false)
  })
})
