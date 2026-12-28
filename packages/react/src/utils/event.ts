import type { CalendarController, ICalendarEvent, IEventCategory } from '@arktikum/calendar-core'
import type { CSSProperties } from 'react'

export function getEventName({ name }: ICalendarEvent): string {
  return name || '(No title)'
}

export function getEventColor(controller: CalendarController, event: ICalendarEvent): string {
  return getEventCategory(controller, event)?.color ?? 'var(--calendar-event-color)'
}

export function isEventMuted(controller: CalendarController, event: ICalendarEvent): boolean {
  return getEventCategory(controller, event)?.style === 'muted'
}

function getEventCategory(controller: CalendarController, { categoryId }: ICalendarEvent): IEventCategory | undefined {
  return categoryId === undefined ? undefined : controller.getCategory(categoryId)
}

/** Makes the color available to the styles of the event */
export function getColorStyle(color: string): CSSProperties {
  return { '--event-color': color } as CSSProperties
}
