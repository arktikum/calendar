import type { IEventOccurrence, ITimeGridSegment } from '@/types/index.ts'

import { compareOccurrences } from '@/calculations/occurrences.ts'
import { addDays, getMinuteOfDay, intersects, MINUTES_PER_DAY } from '@/utils/date.ts'

/** Shorter events still need some place for their names */
const MIN_SEGMENT_MINUTES = 15

type Interval = Pick<ITimeGridSegment, 'occurrence' | 'startMinute' | 'endMinute' | 'isStart' | 'isEnd'>

/**
 * Places occurrences within one day, side by side when they overlap
 */
export function layoutTimeGrid(occurrences: readonly IEventOccurrence[], day: Date): ITimeGridSegment[] {
  const intervals = occurrences
    .filter((occurrence) => intersects(occurrence, { startDate: day, endDate: addDays(day, 1) }))
    .toSorted(compareOccurrences)
    .map((occurrence) => createInterval(occurrence, day))

  return groupOverlapping(intervals).flatMap(layoutGroup)
}

function createInterval(occurrence: IEventOccurrence, day: Date): Interval {
  const isStart = occurrence.startDate >= day
  const isEnd = occurrence.endDate <= addDays(day, 1)
  const start = isStart ? getMinuteOfDay(occurrence.startDate) : 0
  const end = occurrence.endDate < addDays(day, 1) ? getMinuteOfDay(occurrence.endDate) : MINUTES_PER_DAY

  const startMinute = Math.min(start, MINUTES_PER_DAY - MIN_SEGMENT_MINUTES)
  return { occurrence, startMinute, endMinute: Math.max(end, startMinute + MIN_SEGMENT_MINUTES), isStart, isEnd }
}

/** Splits sorted intervals at the moments when nothing happens */
function groupOverlapping(intervals: readonly Interval[]): Interval[][] {
  const groups: Interval[][] = []
  let groupEnd = 0
  for (const interval of intervals) {
    const group = groups.at(-1)
    if (group && interval.startMinute < groupEnd) {
      group.push(interval)
    } else {
      groups.push([interval])
    }
    groupEnd = Math.max(groupEnd, interval.endMinute)
  }
  return groups
}

function layoutGroup(group: readonly Interval[]): ITimeGridSegment[] {
  const columns: Interval[][] = []
  const placed = group.map((interval) => {
    let column = columns.findIndex((intervals) => !intervals.some((other) => overlap(interval, other)))
    if (column < 0) {
      column = columns.length
      columns.push([])
    }
    columns[column]?.push(interval)
    return { interval, column }
  })

  return placed.map(({ interval, column }) => {
    const nextOccupied = columns.findIndex(
      (intervals, index) => index > column && intervals.some((other) => overlap(interval, other))
    )
    const columnSpan = (nextOccupied < 0 ? columns.length : nextOccupied) - column
    return { ...interval, column, columnSpan, columnCount: columns.length }
  })
}

function overlap(a: Interval, b: Interval): boolean {
  return a.startMinute < b.endMinute && b.startMinute < a.endMinute
}
