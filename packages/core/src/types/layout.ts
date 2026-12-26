/**
 * Layout type definitions.
 * Describe where to draw events in units of time, so the UI is free to choose the sizes.
 */

import type { IEventOccurrence } from './calendarEvent.ts'

/**
 * Part of an occurrence within one row of days: a week of the month view or the all-day row
 */
export interface IDayRowSegment {
  readonly occurrence: IEventOccurrence
  /** Index of the first day in the row */
  readonly startIndex: number
  /** Number of days */
  readonly span: number
  /** Position from the top. Segments of the same lane never overlap */
  readonly lane: number
  /** False when the event continues from the days before the row */
  readonly isStart: boolean
  /** False when the event continues after the row */
  readonly isEnd: boolean
}

export interface ILimitedDayRow {
  readonly segments: readonly IDayRowSegment[]
  /** Number of hidden events for every day of the row */
  readonly hiddenCounts: readonly number[]
}

/**
 * Part of an occurrence within one day of the time grid
 */
export interface ITimeGridSegment {
  readonly occurrence: IEventOccurrence
  /** Minutes from midnight */
  readonly startMinute: number
  readonly endMinute: number
  /** Events at the same time share the width of the day: each one starts at its column and takes `columnSpan` of them */
  readonly column: number
  readonly columnSpan: number
  readonly columnCount: number
  /** False when the event continues from the previous day */
  readonly isStart: boolean
  /** False when the event continues on the next day */
  readonly isEnd: boolean
}
