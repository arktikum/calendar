import type { EventId, ICalendarEvent } from './calendarEvent.ts'
import type { ICalendarConfig } from './options.ts'
import type { CalendarView } from './view.ts'

export interface IEventChange {
  readonly previous: ICalendarEvent
  readonly current: ICalendarEvent
}

/**
 * Event payload map - maps event types to their payloads
 */
export interface ICalendarEventMap {
  'events:added': {
    readonly events: readonly ICalendarEvent[]
    /**
     * The recurring event these ones were a part of. Set when only some occurrences were changed,
     * right after 'events:updated' for the rest of the series.
     */
    readonly splitFrom?: EventId
  }
  'events:hydrated': {
    readonly events: readonly ICalendarEvent[]
  }
  'events:updated': {
    readonly eventId: EventId
    readonly change: IEventChange
  }
  'events:removed': {
    readonly eventIds: readonly EventId[]
    readonly events: readonly ICalendarEvent[]
  }
  'categories:changed': {}
  'view:changed': {
    readonly view: CalendarView
    readonly date: Date
  }
  'config:changed': {
    readonly config: ICalendarConfig
  }
  'selection:changed': {}
  'draft:changed': {}
}

/**
 * Unsubscribe function returned from event subscription
 */
export type Unsubscribe = () => void

/**
 * Event emitter interface
 */
export interface IEventEmitter<TEventMap> {
  on<K extends keyof TEventMap>(event: K, handler: (payload: TEventMap[K]) => void): Unsubscribe
  off<K extends keyof TEventMap>(event: K, handler: (payload: TEventMap[K]) => void): void
  emit<K extends keyof TEventMap>(event: K, payload: TEventMap[K]): void
  once<K extends keyof TEventMap>(event: K, handler: (payload: TEventMap[K]) => void): Unsubscribe
}
