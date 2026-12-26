import type { CalendarView } from '@arktikum/calendar-core'

import { Switcher, SwitcherItem } from '@arktikum/components-react'

import { useCalendar, useCalendarView } from '@/hooks/index.ts'

const VIEWS: readonly { view: CalendarView; label: string }[] = [
  { view: 'day', label: 'Day' },
  { view: 'week', label: 'Week' },
  { view: 'month', label: 'Month' },
  { view: 'agenda', label: 'Agenda' },
]

export function ViewSwitcher() {
  const controller = useCalendar()
  const { view: currentView } = useCalendarView()

  return (
    <Switcher
      value={currentView}
      onValueChange={(value) => controller.setView(value as CalendarView)}
    >
      {VIEWS.map(({ view, label }) => (
        <SwitcherItem
          key={view}
          value={view}
        >
          {label}
        </SwitcherItem>
      ))}
    </Switcher>
  )
}
