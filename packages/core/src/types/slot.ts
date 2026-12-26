/**
 * A place in the calendar where an event can be created or dropped
 */
export interface ISlot {
  readonly day: Date
  /** Minutes from midnight in the time grid. Null in the places that stand for the whole day */
  readonly minute: number | null
}

export type EventEdge = 'start' | 'end'
