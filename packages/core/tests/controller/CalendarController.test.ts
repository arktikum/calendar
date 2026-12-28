import { range, startDays, toLocalString } from '@tests/helpers/events.ts'
import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, test, vi } from 'vitest'

import type {
  ICalendarEvent,
  ICalendarEventMap,
  IEventOccurrence,
  IEventUpdate,
  RecurrenceScope,
} from '@/types/index.ts'

import { CalendarController } from '@/controller/index.ts'
import { bindHistory } from '@/history/index.ts'
import { parseDate, toDateString } from '@/utils/date.ts'

describe('CalendarController', () => {
  let calendar: CalendarController

  const names = () => calendar.visibleOccurrences.map(({ event }) => event.name)
  const occurrenceOn = (day: string): IEventOccurrence => {
    const occurrence = calendar.visibleOccurrences.find(({ startDate }) => toDateString(startDate) === day)
    assert.ok(occurrence, `No occurrence on ${day}`)
    return occurrence
  }
  const daysOf = (event: ICalendarEvent | undefined) => startDays(event!, '2026-01-01', '2026-02-01')

  beforeEach(() => {
    calendar = new CalendarController({
      date: '2026-01-15',
      categories: [
        { id: 'work', title: 'Work', color: '#8b5cf6' },
        { id: 'home', title: 'Home', color: '#10b981' },
      ],
    })
  })

  describe('navigation', () => {
    test('should show the current month by default', () => {
      const { view, date } = new CalendarController()

      assert.equal(view, 'month')
      assert.equal(toDateString(date), toDateString(new Date()))
    })

    test('should go to the next and the previous month', () => {
      calendar.goToNext()
      assert.equal(toDateString(calendar.date), '2026-02-15')

      calendar.goToPrevious()
      calendar.goToPrevious()
      assert.equal(toDateString(calendar.date), '2025-12-15')
    })

    test('should show the current day in another view', () => {
      calendar.setView('week')

      assert.equal(toDateString(calendar.visibleRange.startDate), '2026-01-12')
      assert.equal(toDateString(calendar.visibleRange.endDate), '2026-01-19')
    })

    test('should notify about the new view and date', () => {
      const changes: ICalendarEventMap['view:changed'][] = []
      calendar.on('view:changed', (change) => changes.push(change))

      calendar.goToDate('2026-03-01', 'day')

      assert.deepEqual(changes, [{ view: 'day', date: parseDate('2026-03-01') }])
    })
  })

  describe('events', () => {
    test('should show events of the visible days, all-day ones first', () => {
      calendar.addEvents([
        { name: 'Call', startDate: '2026-01-05T09:00' },
        { name: 'Trip', startDate: '2026-01-10' },
        { name: 'Party', startDate: '2026-03-01' },
      ])

      assert.deepEqual(names(), ['Trip', 'Call'])
      assert.equal(calendar.eventCount, 3)
    })

    test('should generate ids that are not taken', () => {
      calendar.addEvent({ id: 'event_1', name: 'A', startDate: '2026-01-05' })
      const event = calendar.addEvent({ name: 'B', startDate: '2026-01-05' })

      assert.notEqual(event.id, 'event_1')
      assert.throws(() => calendar.addEvent({ id: 'event_1', name: 'C', startDate: '2026-01-05' }), /already exists/)
    })

    test('should notify about every kind of change', () => {
      const changes: unknown[] = []
      calendar.on('events:added', ({ events }) => changes.push(['added', events.length]))
      calendar.on('events:updated', ({ change }) =>
        changes.push(['updated', change.previous.name, change.current.name])
      )
      calendar.on('events:removed', ({ eventIds }) => changes.push(['removed', ...eventIds]))

      calendar.addEvent({ id: 'a', name: 'A', startDate: '2026-01-05' })
      calendar.updateEvent('a', { name: 'B' })
      calendar.removeEvent('a')
      calendar.removeEvent('a')
      calendar.updateEvent('a', { name: 'C' })

      assert.deepEqual(changes, [
        ['added', 1],
        ['updated', 'A', 'B'],
        ['removed', 'a'],
      ])
    })

    test('should replace all events when hydrated', () => {
      calendar.addEvent({ name: 'Old', startDate: '2026-01-05' })
      calendar.hydrate([{ name: 'New', startDate: '2026-01-05' }])

      assert.deepEqual(names(), ['New'])
    })

    test('should not let users edit read-only events', () => {
      const event = calendar.addEvent({ name: 'Holiday', startDate: '2026-01-05', readOnly: true })
      const other = calendar.addEvent({ name: 'Call', startDate: '2026-01-05' })

      assert.equal(calendar.isEditable(event), false)
      assert.equal(calendar.isEditable(other), true)

      calendar.setConfig({ editable: false })
      assert.equal(calendar.isEditable(other), false)
    })

    test('should not let users resize some of the events', () => {
      const release = calendar.addEvent({ name: 'Release', startDate: '2026-01-05', resizable: false })
      const holiday = calendar.addEvent({ name: 'Holiday', startDate: '2026-01-05', readOnly: true })
      const trip = calendar.addEvent({ name: 'Trip', startDate: '2026-01-05' })

      assert.equal(calendar.isEditable(release), true)
      assert.equal(calendar.isResizable(release), false)
      assert.equal(calendar.isResizable(holiday), false)
      assert.equal(calendar.isResizable(trip), true)

      const renamed = calendar.updateEvent(release.id, { name: 'Release 2' })
      assert.equal(calendar.isResizable(renamed!), false)
    })
  })

  describe('categories', () => {
    beforeEach(() => {
      calendar.addEvents([
        { name: 'Call', startDate: '2026-01-05', categoryId: 'work' },
        { name: 'Dinner', startDate: '2026-01-06', categoryId: 'home' },
        { name: 'Walk', startDate: '2026-01-07' },
      ])
    })

    test('should hide events of a hidden category', () => {
      calendar.setCategoryHidden('work', true)
      assert.deepEqual(names(), ['Dinner', 'Walk'])

      calendar.setCategoryHidden('work', false)
      assert.deepEqual(names(), ['Call', 'Dinner', 'Walk'])
    })

    test('should keep the style of a category until it is changed', () => {
      calendar.updateCategory('work', { style: 'muted' })
      calendar.updateCategory('work', { title: 'Done' })
      assert.equal(calendar.getCategory('work')?.style, 'muted')

      calendar.updateCategory('work', { style: 'colored' })
      assert.equal(calendar.getCategory('work')?.style, 'colored')
    })

    test('should show events of a removed category', () => {
      calendar.setCategoryHidden('work', true)
      calendar.removeCategory('work')

      assert.deepEqual(names(), ['Call', 'Dinner', 'Walk'])
    })

    test('should notify only when something changes', () => {
      let count = 0
      calendar.on('categories:changed', () => count++)

      calendar.updateCategory('work', { color: '#000000' })
      calendar.updateCategory('unknown', { color: '#000000' })
      calendar.setCategoryHidden('work', false)

      assert.equal(count, 1)
      assert.deepEqual(calendar.getCategory('work'), {
        id: 'work',
        title: 'Work',
        color: '#000000',
        style: undefined,
      })
    })
  })

  describe('selection', () => {
    beforeEach(() => {
      calendar.addEvent({ id: 'a', name: 'A', startDate: '2026-01-05' })
      calendar.selectOccurrence(occurrenceOn('2026-01-05').id)
    })

    test('should follow the event when it changes', () => {
      calendar.updateEvent('a', { name: 'B', startDate: '2026-01-06', endDate: '2026-01-07' })

      assert.equal(calendar.selectedOccurrence?.event.name, 'B')
    })

    test('should be cleared when the event is not visible anymore', () => {
      let count = 0
      calendar.on('selection:changed', () => count++)

      calendar.removeEvent('a')
      assert.equal(calendar.selectedOccurrence, undefined)
      assert.equal(count, 1)

      calendar.addEvent({ id: 'a', name: 'A', startDate: '2026-01-05' })
      assert.equal(calendar.selectedOccurrence, undefined)
    })

    test('should be cleared after going to other days', () => {
      calendar.goToNext()
      calendar.goToPrevious()

      assert.equal(calendar.selectedOccurrence, undefined)
    })
  })

  describe('recurring events', () => {
    let added: ICalendarEvent[]

    const update = (day: string, updates: IEventUpdate, scope: RecurrenceScope) =>
      calendar.updateOccurrence(occurrenceOn(day), updates, scope)
    const series = () => calendar.getEvent('standup')

    beforeEach(() => {
      calendar.addEvent({
        id: 'standup',
        name: 'Standup',
        startDate: '2026-01-05T10:00',
        endDate: '2026-01-05T10:15',
        recurrence: { frequency: 'weekly', count: 4 },
      })
      added = []
      calendar.on('events:added', ({ events }) => added.push(...events))
    })

    test('should change only this occurrence', () => {
      const moved = update('2026-01-12', { startDate: '2026-01-13T11:00', endDate: '2026-01-13T11:15' }, 'this')

      assert.deepEqual(daysOf(series()), ['2026-01-05', '2026-01-19', '2026-01-26'])
      assert.equal(toLocalString(moved!.startDate), '2026-01-13T11:00')
      assert.equal(moved?.name, 'Standup')
      assert.equal(moved?.recurrence, undefined)
      assert.deepEqual(added, [moved])
    })

    test('should change this and the following occurrences', () => {
      const moved = update('2026-01-19', { startDate: '2026-01-20T10:00', endDate: '2026-01-20T10:15' }, 'following')

      assert.deepEqual(daysOf(series()), ['2026-01-05', '2026-01-12'])
      assert.deepEqual(daysOf(moved), ['2026-01-20', '2026-01-27'])
      assert.equal(calendar.getOccurrences(range('2026-01-01', '2027-01-01')).length, 4)
    })

    test('should change all occurrences', () => {
      const moved = update('2026-01-19', { startDate: '2026-01-20T12:00', endDate: '2026-01-20T12:30' }, 'all')

      assert.deepEqual(daysOf(moved), ['2026-01-06', '2026-01-13', '2026-01-20', '2026-01-27'])
      assert.equal(toLocalString(moved!.endDate), '2026-01-06T12:30')
      assert.equal(calendar.eventCount, 1)
    })

    test('should keep the event when all following occurrences are changed from the first one', () => {
      update('2026-01-05', { name: 'Daily' }, 'following')

      assert.equal(series()?.name, 'Daily')
      assert.equal(calendar.eventCount, 1)
    })

    test('should keep the changed occurrence when the event stops repeating', () => {
      const single = update('2026-01-19', { recurrence: null }, 'all')

      assert.deepEqual(daysOf(single), ['2026-01-19'])
      assert.equal(single?.id, 'standup')
    })

    test('should tell which event the changed occurrence was a part of', () => {
      const payloads: ICalendarEventMap['events:added'][] = []
      calendar.on('events:added', (payload) => payloads.push(payload))

      update('2026-01-12', { name: 'Demo' }, 'this')

      assert.equal(payloads[0]?.splitFrom, 'standup')
    })

    test('should remove a part of the occurrences', () => {
      calendar.removeOccurrence(occurrenceOn('2026-01-12'), 'this')
      assert.deepEqual(daysOf(series()), ['2026-01-05', '2026-01-19', '2026-01-26'])

      calendar.removeOccurrence(occurrenceOn('2026-01-19'), 'following')
      assert.deepEqual(daysOf(series()), ['2026-01-05'])
    })

    test('should remove the event together with its last occurrence', () => {
      calendar.removeOccurrence(occurrenceOn('2026-01-12'), 'following')
      calendar.removeOccurrence(occurrenceOn('2026-01-05'), 'this')

      assert.equal(calendar.eventCount, 0)
    })

    test('should change the event itself when it does not repeat', () => {
      calendar.addEvent({ id: 'lunch', name: 'Lunch', startDate: '2026-01-06T12:00' })
      update('2026-01-06', { name: 'Dinner' }, 'this')

      assert.equal(calendar.getEvent('lunch')?.name, 'Dinner')
    })
  })

  describe('draft', () => {
    test('should add the event only after saving', () => {
      calendar.startDraft({ startDate: '2026-01-05T10:00' })
      calendar.updateDraft({ name: 'Call' })
      assert.equal(calendar.eventCount, 0)

      const event = calendar.saveDraft()
      assert.equal(event?.name, 'Call')
      assert.equal(calendar.getEvent(event!.id), event)
      assert.equal(calendar.draft, null)
    })

    test('should have the default duration and the first visible category', () => {
      calendar.setConfig({ defaultDuration: 30 })
      calendar.setCategoryHidden('work', true)
      calendar.startDraft({ startDate: '2026-01-05T10:00' })

      assert.equal(toLocalString(calendar.draft!.event.endDate), '2026-01-05T10:30')
      assert.equal(calendar.draft?.event.categoryId, 'home')
    })

    test('should start on the current day by default', () => {
      calendar.startDraft()

      assert.equal(calendar.draft?.event.allDay, false)
      assert.ok(['2026-01-15', '2026-01-16'].includes(toDateString(calendar.draft!.event.startDate)))
    })

    test('should trim the name', () => {
      calendar.setConfig({ createEventId: ({ name }) => `${name}.md` })
      calendar.startDraft({ name: ' Review ', startDate: '2026-01-05' })
      const event = calendar.saveDraft()
      assert.equal(event?.name, 'Review')
      assert.equal(event?.id, 'Review.md')

      calendar.startEditing(occurrenceOn('2026-01-05'))
      calendar.updateDraft({ name: ' Demo ' })
      assert.equal(calendar.saveDraft()?.name, 'Demo')
    })

    test('should not change the name when only other fields are edited', () => {
      calendar.addEvent({ id: 'a', name: ' A ', startDate: '2026-01-05' })
      calendar.startEditing(occurrenceOn('2026-01-05'))
      calendar.updateDraft({ location: 'Office' })

      assert.equal(calendar.saveDraft()?.name, ' A ')
    })

    test('should keep the current draft when another one is saved', () => {
      calendar.addEvent({ id: 'a', name: 'A', startDate: '2026-01-05', recurrence: { frequency: 'daily', count: 2 } })
      calendar.startEditing(occurrenceOn('2026-01-06'))
      calendar.updateDraft({ name: 'B' })
      const { draft } = calendar
      calendar.startDraft({ name: 'C', startDate: '2026-01-07' })
      calendar.saveDraft('this', draft)

      assert.deepEqual(names(), ['A', 'B'])
      assert.equal(calendar.draft?.event.name, 'C')
    })

    describe('with all-day events by default', () => {
      beforeEach(() => {
        calendar.setConfig({ defaultAllDay: true })
        vi.useFakeTimers({ now: new Date('2026-01-20T23:30') })
      })

      afterEach(() => {
        vi.useRealTimers()
      })

      test('should take the current day of the calendar', () => {
        calendar.startDraft()

        const { startDate, endDate, allDay } = calendar.draft!.event
        assert.equal(allDay, true)
        assert.equal(toLocalString(startDate), '2026-01-15T00:00')
        assert.equal(toLocalString(endDate), '2026-01-16T00:00')
      })

      test('should keep the time when it is set', () => {
        calendar.startDraft({ startDate: '2026-01-05T10:00' })
        assert.equal(calendar.draft?.event.allDay, false)
        assert.equal(toLocalString(calendar.draft!.event.startDate), '2026-01-05T10:00')

        calendar.startDraft({ allDay: false })
        assert.equal(calendar.draft?.event.allDay, false)
      })
    })

    describe('with custom ids', () => {
      beforeEach(() => {
        calendar.setConfig({ createEventId: ({ name }) => `${name}.md` })
      })

      test('should create the id from the saved event', () => {
        const history = bindHistory(calendar)
        calendar.startDraft({ startDate: '2026-01-05' })
        calendar.updateDraft({ name: 'Call' })

        assert.equal(calendar.saveDraft()?.id, 'Call.md')

        history.back()
        assert.equal(calendar.eventCount, 0)
        history.forward()
        assert.equal(calendar.getEvent('Call.md')?.name, 'Call')
      })

      test('should keep the ids of existing events', () => {
        const event = calendar.addEvent({ id: 'a', name: 'A', startDate: '2026-01-05' })
        calendar.startEditing(occurrenceOn('2026-01-05'))
        calendar.updateDraft({ name: 'B' })

        assert.equal(calendar.saveDraft()?.id, event.id)
      })

      test('should keep the draft when the id is taken', () => {
        calendar.addEvent({ id: 'Call.md', name: 'Call', startDate: '2026-01-05' })
        calendar.startDraft({ name: 'Call', startDate: '2026-01-06' })

        assert.throws(() => calendar.saveDraft(), /already exists/)
        assert.equal(calendar.draft?.event.name, 'Call')
        assert.equal(calendar.eventCount, 1)
      })
    })

    test('should be thrown away without changes in the calendar', () => {
      calendar.addEvent({ id: 'a', name: 'A', startDate: '2026-01-05' })
      calendar.startEditing(occurrenceOn('2026-01-05'))
      calendar.updateDraft({ name: 'B' })
      calendar.discardDraft()

      assert.equal(calendar.getEvent('a')?.name, 'A')
      assert.equal(calendar.saveDraft(), undefined)
    })

    test('should not change the event when there is nothing to save', () => {
      const event = calendar.addEvent({ id: 'a', name: 'A', startDate: '2026-01-05' })
      calendar.on('events:updated', () => assert.fail('Nothing has changed'))
      calendar.startEditing(occurrenceOn('2026-01-05'))

      assert.equal(calendar.saveDraft(), event)
    })

    test('should change one occurrence of a recurring event', () => {
      calendar.addEvent({ id: 'a', name: 'A', startDate: '2026-01-05', recurrence: { frequency: 'daily', count: 3 } })
      calendar.startEditing(occurrenceOn('2026-01-06'))
      calendar.updateDraft({ name: 'B' })
      const event = calendar.saveDraft('this')

      assert.deepEqual(names(), ['A', 'B', 'A'])
      assert.deepEqual(daysOf(event), ['2026-01-06'])
    })

    test('should move the new recurrence together with the dates', () => {
      calendar.addEvent({ id: 'a', name: 'A', startDate: '2026-01-05' })
      calendar.startEditing(occurrenceOn('2026-01-05'))
      calendar.updateDraft({ recurrence: { frequency: 'weekly', weekdays: [1, 3] } })
      calendar.updateDraft({ startDate: '2026-01-06', endDate: '2026-01-07' })
      calendar.saveDraft()

      assert.deepEqual(calendar.getEvent('a')?.recurrence?.weekdays, [2, 4])
    })

    test('should be thrown away when the event is removed', () => {
      calendar.addEvent({ id: 'a', name: 'A', startDate: '2026-01-05' })
      calendar.startEditing(occurrenceOn('2026-01-05'))
      calendar.removeEvent('a')

      assert.equal(calendar.draft, null)
    })

    test('should be thrown away only when the loaded events do not include the event', () => {
      const input = { id: 'a', name: 'A', startDate: '2026-01-05' }
      calendar.addEvent(input)
      calendar.startEditing(occurrenceOn('2026-01-05'))

      calendar.hydrate([input])
      assert.equal(calendar.draft?.event.id, 'a')

      calendar.hydrate([])
      assert.equal(calendar.draft, null)
    })
  })
})
