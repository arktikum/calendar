# @arktikum/calendar-react

**Composable, themeable React components for `@arktikum/calendar-core`.**

[![npm](https://img.shields.io/npm/v/%40arktikum%2Fcalendar-react?style=flat-square&color=6366f1)](https://www.npmjs.com/package/@arktikum/calendar-react)
[![License: MIT](https://img.shields.io/badge/license-MIT-6366f1?style=flat-square)](./LICENSE)

The default UI for Arktikum Calendar: month, week, day and agenda views, an event editor, drag and drop, and keyboard shortcuts. Restyle anything with CSS variables, or replace parts with your own components.

## Install

`react` and `react-dom` (≥18), `@arktikum/calendar-core` and `@arktikum/components-react` are peer dependencies.

```bash
pnpm add @arktikum/calendar-core @arktikum/calendar-react @arktikum/components-react
```

## Quick start

```tsx
import { createCalendar } from '@arktikum/calendar-core'
import { Calendar } from '@arktikum/calendar-react'
import '@arktikum/calendar-react/styles.css'

const calendar = createCalendar()

calendar.addEvents([
  { name: 'Design review', startDate: '2026-01-14T11:00', endDate: '2026-01-14T12:00' },
  { name: 'Conference', startDate: '2026-01-15', endDate: '2026-01-17' },
])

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

The calendar is as high as its parent.

## Composable by design

`<Calendar>` is a context provider; its children are components you arrange however you like. Omit the sidebar, or build your own toolbar from `Navigation` and `ViewSwitcher`. Outside of `<Calendar>`, they need a `<CalendarProvider controller={calendar}>` around them.

Replace a part for one calendar with `components`:

```tsx
<Calendar controller={calendar} components={{ EventContent: MyEventContent }}>
```

| Component      | What it is                                       |
| -------------- | ------------------------------------------------ |
| `Toolbar`      | Navigation, the "New event" button and the views |
| `Container`    | The place for the sidebar and the view           |
| `Sidebar`      | A small month and the categories                 |
| `View`         | The current view                                 |
| `EventContent` | What is written inside of an event               |
| `EventDetails` | The popover with the selected event              |
| `EventEditor`  | The popover where an event is created or edited  |

## Theming

Styles are driven by CSS custom properties scoped to `.evc-calendar`. Override them to rebrand, or flip on the built-in dark theme with `data-theme="dark"`:

```tsx
<div data-theme="dark">
  <Calendar controller={calendar}>…</Calendar>
</div>
```

```css
.evc-calendar {
  --calendar-accent: #0ea5e9;
  --calendar-event-color: #0ea5e9;
  --calendar-hour-height: 60px;
  --calendar-font-family: 'Inter', sans-serif;
}
```

## Hooks

Low-level hooks are exported for building custom components. They render the component again when their data changes:

`useCalendar`, `useCalendarUpdates`, `useCalendarView`, `useCategories`, `useDateFormatter`, `useDraft`, `useOccurrences`, `useSelectedOccurrence`, `useInteractionContext`.
