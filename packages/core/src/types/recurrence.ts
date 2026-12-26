import type { DateInput } from './time.ts'

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly'

/**
 * How an event repeats, starting from its own dates
 */
export interface IRecurrence {
  readonly frequency: RecurrenceFrequency
  /** 2 means every second day, week, month or year */
  readonly interval: number
  /** Weekly only (0=Sunday, 1=Monday, ... 6=Saturday). The weekday of the event when omitted */
  readonly weekdays?: readonly number[]
  /**
   * Monthly only. 2 means the second Tuesday of every month when the event is on Tuesday, -1 means the last one.
   * The same day of the month when omitted
   */
  readonly weekOfMonth?: number
  /** The last day when the event may start. Never earlier than its first day */
  readonly until?: Date
  /** Total number of occurrences, including the excluded ones */
  readonly count?: number
  /** Days of the occurrences that were removed or changed separately from the others */
  readonly excludedDates?: readonly Date[]
}

export interface IRecurrenceInput {
  frequency: RecurrenceFrequency
  interval?: number
  weekdays?: readonly number[]
  weekOfMonth?: number
  until?: DateInput
  count?: number
  excludedDates?: readonly DateInput[]
}

/**
 * Which occurrences of a recurring event to change
 */
export type RecurrenceScope = 'this' | 'following' | 'all'
