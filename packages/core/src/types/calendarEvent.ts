/**
 * Calendar event type definitions.
 * Common fields are named like in the Gantt and Kanban task model, so the same data can be shown in every view.
 */

import type { CategoryId } from './category.ts'
import type { IRecurrence, IRecurrenceInput } from './recurrence.ts'
import type { DateInput, ITimeRange } from './time.ts'

/**
 * Unique identifier for calendar events
 */
export type EventId = string | number

/**
 * When an event takes place. The end is exclusive: an all-day event on January 5 ends on January 6 at 00:00.
 */
export interface IEventDates extends ITimeRange {
  readonly allDay: boolean
}

export interface ICalendarEvent extends IEventDates {
  readonly id: EventId
  readonly name: string
  readonly categoryId?: CategoryId
  readonly location?: string
  readonly description?: string
  readonly recurrence?: IRecurrence
  /** Users can't move, edit or remove a read-only event */
  readonly readOnly: boolean
  /** When false, users can move and edit the event, but can't change its length */
  readonly resizable: boolean
}

/**
 * Unique identifier for occurrences. Stays the same when a non-recurring event is moved.
 */
export type OccurrenceId = string

/**
 * An event at one of its dates. A recurring event has many occurrences, any other event has exactly one.
 */
export interface IEventOccurrence extends IEventDates {
  readonly id: OccurrenceId
  readonly event: ICalendarEvent
}

/**
 * Input format for creating events - flexible with defaults
 */
export interface IEventInput {
  id?: EventId
  name: string
  startDate: DateInput
  /** One hour or one day after the start by default */
  endDate?: DateInput
  /** By default, true when `startDate` has no time, e.g. '2026-01-05' */
  allDay?: boolean
  categoryId?: CategoryId | null
  location?: string | null
  description?: string | null
  recurrence?: IRecurrenceInput | null
  readOnly?: boolean
  /** True by default */
  resizable?: boolean
}

/**
 * Omitted fields stay as they are, null clears the field
 */
export type IEventUpdate = Partial<Omit<IEventInput, 'id'>>

/**
 * An event that is being created or edited. The calendar doesn't change until the draft is saved.
 */
export interface IEventDraft {
  /** How the event will look after saving */
  readonly event: ICalendarEvent
  /** The occurrence that is being edited, null for a new event */
  readonly occurrence: IEventOccurrence | null
  readonly changes: IEventUpdate
}
