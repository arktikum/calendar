import type { CalendarController, ICalendarEventMap } from '@arktikum/calendar-core'

import { useEffect, useReducer } from 'react'

import { useCalendarContext } from '@/context/CalendarContext.tsx'

export function useCalendar(): CalendarController {
  const { controller } = useCalendarContext()
  return controller
}

/**
 * Returns the controller and renders the component again after each of the events.
 * The list of events must not change between renders.
 */
export function useCalendarUpdates(events: readonly (keyof ICalendarEventMap)[]): CalendarController {
  const controller = useCalendar()
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0)

  useEffect(() => {
    const unsubscribes = events.map((event) => controller.on(event, forceUpdate))
    return () => unsubscribes.forEach((unsubscribe) => unsubscribe())
  }, [controller, events])

  return controller
}
