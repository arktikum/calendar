# @arktikum/calendar-core

**Headless, zero-dependency calendar engine.**

[![npm](https://img.shields.io/npm/v/%40arktikum%2Fcalendar-core?style=flat-square&color=6366f1)](https://www.npmjs.com/package/@arktikum/calendar-core)
[![License: MIT](https://img.shields.io/badge/license-MIT-6366f1?style=flat-square)](./LICENSE)

`@arktikum/calendar-core` is everything behind a calendar — events, recurrence, views, layout and the math of drag and drop — with **no DOM and no framework**. Use it to build a calendar UI in React, Vue, Svelte or plain TypeScript. For a ready React UI, see [`@arktikum/calendar-react`](https://www.npmjs.com/package/@arktikum/calendar-react).

## Features

- **Zero runtime dependencies**
- **Headless** — framework-agnostic, no DOM access
- Day, week, month and agenda views
- Timed, all-day and multi-day events
- Recurring events: by days, weeks, months or years, with an end date or a number of times
- Changes of one occurrence, of this and the following ones, or of all
- Layout of overlapping and multi-day events, with a limit for "+2 more"
- Drafts: an event changes only after it is saved
- Typed event emitter (`on` / `once`), undo and redo
- Local time: an event at 10:00 stays at 10:00 when daylight saving begins or ends

## Install

```bash
pnpm add @arktikum/calendar-core
# or
npm install @arktikum/calendar-core
```

## Quick start

```ts
import { createCalendar } from '@arktikum/calendar-core'

const calendar = createCalendar({ view: 'week', date: '2026-01-14' })

calendar.addEvents([
  { id: 'review', name: 'Design review', startDate: '2026-01-14T11:00', endDate: '2026-01-14T12:00' },
  { id: 'conference', name: 'Conference', startDate: '2026-01-15', endDate: '2026-01-17' },
  {
    id: 'standup',
    name: 'Daily standup',
    startDate: '2026-01-12T09:30',
    recurrence: { frequency: 'weekly', weekdays: [1, 2, 3, 4, 5] },
  },
])

// A recurring event has an occurrence on each of its dates.
for (const { event, startDate } of calendar.visibleOccurrences) {
  console.log(startDate, event.name)
}

// React to engine changes from any UI layer.
const unsubscribe = calendar.on('events:updated', ({ change }) => {
  console.log('updated', change.current)
})
unsubscribe()
```

An event without a time takes whole days. The end is not included: the conference is on January 15 and 16.

## Headless means full control

The core returns plain data. Bring any renderer:

```ts
import { layoutTimeGrid } from '@arktikum/calendar-core'

for (const day of calendar.visibleDays) {
  for (const segment of layoutTimeGrid(calendar.visibleOccurrences, day)) {
    // `startMinute` and `endMinute` are the position in the day,
    // `column` and `columnCount` put overlapping events side by side
  }
}
```

## API overview

| Export                                                           | Purpose                                                                 |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `createCalendar(options)`                                        | Entry point; returns a `CalendarController`                             |
| `CalendarController`                                             | Façade: events, categories, navigation, selection, drafts               |
| `layoutTimeGrid(occurrences, day)`                               | Columns of overlapping events for the day and week views                |
| `layoutDayRow(occurrences, days)`                                | Lanes of events for one week of the month view                          |
| `limitDayRow(segments, dayCount, maxLanes)`                      | Hides the lanes that don't fit and counts the hidden events             |
| `getDatesAt`, `getDatesBetween`, `moveDates`, `resizeDates`      | New dates of an event after a click or a drag                           |
| `EventEmitter`                                                   | Typed publish/subscribe                                                 |
| `bindHistory(controller)`                                        | Undo/redo for controller changes: `back()`, `forward()` and `dispose()` |
| `bindToHistory(controller, history)`                             | Same as `bindHistory`, but records into an existing history             |
| `createHistory()`                                                | Standalone undo/redo stack: `push(action)`, `back()` and `forward()`    |
| `parseDate`, `toDateString`, `startOfWeek`, `addDays` and others | Dates in local time                                                     |
