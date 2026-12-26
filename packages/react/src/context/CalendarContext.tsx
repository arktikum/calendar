import type { CalendarController, EventId } from '@arktikum/calendar-core'
import type { ReactNode } from 'react'

import { createContext, useContext, useMemo } from 'react'

import type { CalendarComponents } from '@/types/components.ts'

export interface CalendarContextValue {
  controller: CalendarController
  components?: CalendarComponents
  onEventNavigation?: (eventId: EventId) => void
}

const CalendarContext = createContext<CalendarContextValue | null>(null)

export interface CalendarProviderProps extends CalendarContextValue {
  children: ReactNode
}

export function CalendarProvider({ controller, components, onEventNavigation, children }: CalendarProviderProps) {
  const value = useMemo(
    () => ({ controller, components, onEventNavigation }),
    [controller, components, onEventNavigation]
  )

  return <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>
}

export function useCalendarContext(): CalendarContextValue {
  const context = useContext(CalendarContext)
  if (!context) {
    throw new Error('useCalendarContext must be used within a CalendarProvider')
  }
  return context
}
