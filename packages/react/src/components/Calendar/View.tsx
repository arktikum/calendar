import type { CalendarView } from '@arktikum/calendar-core'
import type { ComponentType } from 'react'

import { useEffect, useRef } from 'react'

import { AgendaView } from '@/components/AgendaView/index.ts'
import { MonthView } from '@/components/MonthView/index.ts'
import { TimeGridView } from '@/components/TimeGridView/index.ts'
import { useCalendar, useCalendarView } from '@/hooks/index.ts'
import { findCalendarRoot } from '@/utils/root.ts'

import styles from './View.module.css'

const VIEWS: Record<CalendarView, ComponentType> = {
  day: TimeGridView,
  week: TimeGridView,
  month: MonthView,
  agenda: AgendaView,
}

export interface ViewProps {
  className?: string
}

export function View({ className }: ViewProps) {
  const controller = useCalendar()
  const { view } = useCalendarView()
  const ref = useRef<HTMLDivElement>(null)
  const CurrentView = VIEWS[view]

  // The focused event or day disappears together with the old dates. Without the focus, shortcuts would stop working
  useEffect(
    () =>
      controller.on('view:changed', () => {
        const element = ref.current
        if (element?.contains(element.ownerDocument.activeElement)) {
          findCalendarRoot(element)?.focus({ preventScroll: true })
        }
      }),
    [controller]
  )

  return (
    <div
      ref={ref}
      className={`${styles.view} ${className ?? ''}`}
    >
      <CurrentView />
    </div>
  )
}
