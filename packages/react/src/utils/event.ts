import type { CalendarController, ICalendarEvent } from '@arktikum/calendar-core'
import type { CSSProperties } from 'react'

export function getEventName({ name }: ICalendarEvent): string {
  return name || '(No title)'
}

export function getEventColor(controller: CalendarController, { categoryId }: ICalendarEvent): string {
  const category = categoryId === undefined ? undefined : controller.getCategory(categoryId)
  return category?.color ?? 'var(--calendar-event-color)'
}

/** Makes the color available to the styles of the event */
export function getColorStyle(color: string): CSSProperties {
  return { '--event-color': color } as CSSProperties
}
