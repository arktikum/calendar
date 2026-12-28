<div align="center">

<h1><img src="assets/logo.svg" width="40" height="40" align="absmiddle" alt=""> Arktikum Calendar</h1>

### Just the calendar.

Month, week, day and agenda views, drag and drop, recurring events, light and dark themes.<br>
Ready to use in React, or headless for everything else.

**No third-party dependencies · TypeScript · MIT**

[![@arktikum/calendar-core](https://img.shields.io/npm/v/%40arktikum%2Fcalendar-core?style=flat-square&label=%40arktikum%2Fcalendar-core&color=6366f1)](https://www.npmjs.com/package/@arktikum/calendar-core)
[![@arktikum/calendar-react](https://img.shields.io/npm/v/%40arktikum%2Fcalendar-react?style=flat-square&label=%40arktikum%2Fcalendar-react&color=6366f1)](https://www.npmjs.com/package/@arktikum/calendar-react)
[![License: MIT](https://img.shields.io/badge/license-MIT-6366f1?style=flat-square)](./LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/arktikum/calendar?style=flat-square&color=6366f1)](https://github.com/arktikum/calendar)

**[Live demo](https://arktikum.github.io/calendar/)** · [Quick start](#quick-start) · [Make it yours](#make-it-yours) · [Report a bug](https://github.com/arktikum/calendar/issues)

<img src="assets/calendar.png" width="100%" alt="Arktikum Calendar in the dark theme with the events of a week">

</div>

## Just the calendar

You need a calendar in your app, not another scheduling service. Arktikum Calendar gives you the calendar and leaves the rest to you: your data, your backend, your design.

🪶 **Light.** 20 KB of JavaScript, gzipped, for the engine and the React UI together. React itself is not included.

🖱️ **Familiar.** It works like Google Calendar: click or drag to create an event, drag it to move or resize, use the same keyboard shortcuts.

🔁 **Recurring events.** On weekdays, every two weeks or on the last Friday of the month. Change one of them, this and the following ones, or all.

🎨 **Yours to restyle.** Change the colors with CSS variables, or replace the toolbar, the sidebar and the event editor with your own components.

🧠 **Works without React.** The engine knows nothing about the DOM. Use it with Vue, Svelte or plain JavaScript.

📅 **Part of a family.** Events have an `id`, a `name`, a `startDate` and an `endDate`, like tasks in [Arktikum Gantt](https://github.com/arktikum/gantt) and [Arktikum Kanban](https://github.com/arktikum/kanban), so one project can have all three views.

---

## Quick start

```bash
npm install @arktikum/calendar-core @arktikum/calendar-react @arktikum/components-react
```

```tsx
import { createCalendar } from '@arktikum/calendar-core'
import { Calendar } from '@arktikum/calendar-react'
import '@arktikum/calendar-react/styles.css'

const calendar = createCalendar()

calendar.addEvent({ name: 'Design review', startDate: '2026-01-14T11:00', endDate: '2026-01-14T12:00' })
calendar.addEvent({ name: 'Conference', startDate: '2026-01-15', endDate: '2026-01-17' })

export function App() {
  return (
    <div style={{ height: '100vh' }}>
      <Calendar controller={calendar}>
        <Calendar.Toolbar />
        <Calendar.Container>
          <Calendar.Sidebar />
          <Calendar.View />
        </Calendar.Container>
      </Calendar>
    </div>
  )
}
```

The calendar is as high as its parent. An event without a time takes whole days, and the end is not included: the conference is on January 15 and 16.

### Save changes

Load the events with `hydrate`, then listen to changes and send them to your backend:

```ts
calendar.hydrate(await loadEvents())

calendar.on('events:added', ({ events }) => saveEvents(events))
calendar.on('events:updated', ({ change }) => saveEvents([change.current]))
calendar.on('events:removed', ({ eventIds }) => removeEvents(eventIds))
```

An all-day event is a day, not a moment. Save it as a string without a time, or it may move to another day in another time zone: `toDateString(event.startDate)` from the core returns `'2026-01-15'`. The same goes for `until` and `excludedDates` of recurring events.

## Make it yours

**Categories.** They give events their colors. Users can hide them in the sidebar:

```ts
const calendar = createCalendar({
  categories: [
    { id: 'work', title: 'Work', color: '#3b82f6' },
    { id: 'home', title: 'Home', color: '#10b981' },
  ],
})

calendar.addEvent({ name: 'Daily standup', startDate: '2026-01-14T09:30', categoryId: 'work' })
```

Events of a category with `style: 'muted'` are gray with an outline, which suits the ones that are done:

```ts
calendar.addCategory({ id: 'done', title: 'Done', color: '#8b8b8b', style: 'muted' })
```

**Settings.** Pass them at the start, or change them later with `calendar.setConfig()`:

```ts
const calendar = createCalendar({
  view: 'week',
  weekStartsOn: 0,
  showWeekends: false,
  locale: 'en-GB',
  editable: false,
})
```

With `defaultAllDay: true`, the "New event" button and the `C` key create all-day events. A click on a time in the day or week view still creates an event at that time.

**Fixed length.** Users can move and edit an event with `resizable: false`, but not make it longer or shorter:

```ts
calendar.addEvent({ name: 'Release', startDate: '2026-01-20', resizable: false })
```

**Theme.** Set `data-theme="dark"` on any parent element, or override the variables:

```css
.evc-calendar {
  --calendar-accent: #0ea5e9;
  --calendar-hour-height: 60px;
}
```

<details>
<summary><b>Recurring events</b></summary>

```ts
calendar.addEvent({
  name: 'Team lunch',
  startDate: '2026-01-13T12:30',
  recurrence: { frequency: 'monthly', weekOfMonth: 2 },
})
```

This lunch is on the second Tuesday of every month. The options:

| Option          | What it does                                                                                       |
| --------------- | -------------------------------------------------------------------------------------------------- |
| `frequency`     | `'daily'`, `'weekly'`, `'monthly'` or `'yearly'`                                                   |
| `interval`      | `2` means every second day, week, month or year                                                    |
| `weekdays`      | Weekly events only, from `0` for Sunday to `6` for Saturday                                        |
| `weekOfMonth`   | Monthly events only: from `1` to `4`, or `-1` for the last week. Without it, the same day of month |
| `until`         | The last day                                                                                       |
| `count`         | How many times the event takes place                                                               |
| `excludedDates` | Days to skip                                                                                       |

When users change or delete a recurring event, the calendar asks which ones: this event, this and the following, or all. In code, pass the answer yourself:

```ts
calendar.updateOccurrence(occurrence, { name: 'Lunch with guests' }, 'following')
```

A changed part becomes an event of its own, so you get `events:updated` for the rest and `events:added` for the new one.

</details>

<details>
<summary><b>Your own event ids</b></summary>

A new event gets its id when the user saves it, so the id can depend on the name:

```ts
const calendar = createCalendar({
  createEventId: (event) => getFreePath(`${event.name}.md`),
})
```

The id must not be taken. Otherwise `saveDraft()` throws an error, and the event stays open in the editor. When users change a part of a recurring event, the new event gets a generated id.

</details>

<details>
<summary><b>Confirm before delete</b></summary>

```ts
const calendar = createCalendar({
  confirmRemoval: (event) => showDialog(`Delete "${event.name}"?`),
})
```

Return `false`, or a promise of it, to keep the event. For a recurring event, the calendar first asks which ones to delete. The calendar doesn't call `confirmRemoval` when you remove events in code, or for undo and redo. In your own components, call `removeOccurrence` from `useInteractionContext()` to ask the user too.

</details>

<details>
<summary><b>Undo and redo</b></summary>

```ts
import { bindHistory } from '@arktikum/calendar-core'

const history = bindHistory(calendar)

history.back()
history.forward()
```

If your app already has a history, use `bindToHistory(calendar, yourHistory)`.

</details>

<details>
<summary><b>Open an event on click</b></summary>

With `onEventNavigation`, the title in the event popover becomes a link:

```tsx
<Calendar controller={calendar} onEventNavigation={(eventId) => navigate(`/events/${eventId}`)}>
```

</details>

<details>
<summary><b>Your own toolbar</b></summary>

Buttons inside of `Calendar.Toolbar` appear at its end. To build your own toolbar anywhere on the page, use its parts:

```tsx
import { CalendarProvider, Navigation, ViewSwitcher } from '@arktikum/calendar-react'

function PageHeader() {
  return (
    <CalendarProvider controller={calendar}>
      <Navigation />
      <ViewSwitcher />
    </CalendarProvider>
  )
}
```

</details>

<details>
<summary><b>Your own components</b></summary>

Replace `Container`, `Toolbar`, `Sidebar`, `View`, `EventContent`, `EventDetails` or `EventEditor`:

```tsx
<Calendar controller={calendar} components={{ EventEditor: MyEditor }}>
```

An editor changes the draft. The calendar shows the draft right away, but the event stays as it is until you save it:

```tsx
import type { EventEditorProps } from '@arktikum/calendar-react'

import { DatesField, useCalendar, useInteractionContext } from '@arktikum/calendar-react'

function MyEditor({ draft }: EventEditorProps) {
  const calendar = useCalendar()
  const { saveDraft } = useInteractionContext()

  return (
    <>
      <input
        value={draft.event.name}
        onChange={(e) => calendar.updateDraft({ name: e.target.value })}
      />
      <DatesField
        dates={draft.event}
        resizable={draft.event.resizable}
        onChange={(dates) => calendar.updateDraft(dates)}
      />
      <button onClick={saveDraft}>Save</button>
      <button onClick={() => calendar.discardDraft()}>Cancel</button>
    </>
  )
}
```

</details>

<details>
<summary><b>Keyboard shortcuts</b></summary>

They work while the focus is inside of the calendar, so they never get in the way of the rest of the page.

| Key                     | What it does                 |
| ----------------------- | ---------------------------- |
| `T`                     | Today                        |
| `J` or `N`              | Next                         |
| `K` or `P`              | Previous                     |
| `D`, `W`, `M`, `A`      | Day, week, month, agenda     |
| `C`                     | New event                    |
| `Delete` or `Backspace` | Delete the selected event    |
| `Esc`                   | Close a popover, stop a drag |

</details>

## Packages

| Package                                      | What it is                                                                 |
| -------------------------------------------- | -------------------------------------------------------------------------- |
| [`@arktikum/calendar-core`](packages/core)   | The headless engine: events, recurrence, views, layout, drafts and history |
| [`@arktikum/calendar-react`](packages/react) | The React components                                                       |

## Development

```bash
pnpm install
pnpm build
pnpm test
pnpm dev
```

## License

[MIT](LICENSE)
