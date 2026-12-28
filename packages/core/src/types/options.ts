import type { EventId, ICalendarEvent, IEventInput } from './calendarEvent.ts'
import type { CategoryId, IEventCategory } from './category.ts'
import type { DateInput } from './time.ts'
import type { CalendarView } from './view.ts'

export interface ICalendarConfig {
  /** 0=Sunday, 1=Monday, ... 6=Saturday */
  readonly weekStartsOn: number
  /** Applies to the week and month views */
  readonly showWeekends: boolean
  /** Number of days in the agenda view */
  readonly agendaDays: number
  /** Step for dragging and resizing (in minutes) */
  readonly snapMinutes: number
  /** Length of an event created with a click (in minutes) */
  readonly defaultDuration: number
  /** New events take the whole day, unless the user picks a time */
  readonly defaultAllDay: boolean
  /** When false, users can only look at the events */
  readonly editable: boolean
  /** BCP 47 tag for dates, e.g. 'en-US'. The language of the browser by default */
  readonly locale?: string
  /** Depends on the locale by default */
  readonly hour12?: boolean
  /** Returns the id of a new event when its draft is saved. Until then, the event has a temporary one */
  readonly createEventId?: (event: ICalendarEvent) => EventId
  /** Asked before a user deletes an event, but not when it is removed in code. The event stays when it returns false */
  readonly confirmRemoval?: (event: ICalendarEvent) => boolean | Promise<boolean>
}

export interface ICalendarOptions extends ICalendarConfig {
  /** The view shows the day, week or month with this date. Today by default */
  readonly date: DateInput
  readonly view: CalendarView
  readonly events: readonly IEventInput[]
  readonly categories: readonly IEventCategory[]
  readonly hiddenCategoryIds: readonly CategoryId[]
}

export const DEFAULT_CALENDAR_CONFIG: ICalendarConfig = {
  weekStartsOn: 1,
  showWeekends: true,
  agendaDays: 30,
  snapMinutes: 15,
  defaultDuration: 60,
  defaultAllDay: false,
  editable: true,
}
