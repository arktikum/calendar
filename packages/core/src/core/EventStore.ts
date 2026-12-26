import type { EventId, ICalendarEvent, IEventInput, IEventUpdate } from '@/types/index.ts'

import { applyUpdates, createEvent } from '@/core/calendarEvent.ts'
import { invariant } from '@/utils/invariant.ts'

export class EventStore {
  private readonly events = new Map<EventId, ICalendarEvent>()
  private idCounter = 0

  get size(): number {
    return this.events.size
  }

  /** Creates an event without storing it */
  create(input: IEventInput): ICalendarEvent {
    return createEvent(input.id ?? this.generateId(), input)
  }

  add(input: IEventInput): ICalendarEvent {
    const event = this.create(input)
    invariant(!this.events.has(event.id), `Event with id "${event.id}" already exists`)
    this.events.set(event.id, event)
    return event
  }

  get(id: EventId): ICalendarEvent | undefined {
    return this.events.get(id)
  }

  getAll(): readonly ICalendarEvent[] {
    return [...this.events.values()]
  }

  update(id: EventId, updates: IEventUpdate): ICalendarEvent | undefined {
    const event = this.events.get(id)
    if (!event) return undefined

    const updated = applyUpdates(event, updates)
    this.events.set(id, updated)
    return updated
  }

  remove(id: EventId): ICalendarEvent | undefined {
    const event = this.events.get(id)
    this.events.delete(id)
    return event
  }

  clear(): void {
    this.events.clear()
  }

  private generateId(): EventId {
    let id: EventId
    do {
      id = `event_${++this.idCounter}`
    } while (this.events.has(id))
    return id
  }
}
