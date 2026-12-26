import type { IDayRowSegment, IEventDates, IEventOccurrence, ILimitedDayRow, OccurrenceId } from '@/types/index.ts'

import { compareOccurrences } from '@/calculations/occurrences.ts'
import { duration } from '@/types/index.ts'
import { addDays, intersects, MS_PER_DAY, startOfDay } from '@/utils/date.ts'

/** Long events don't fit in the time grid, so they are shown together with the all-day ones */
export function isLongEvent(dates: IEventDates): boolean {
  return dates.allDay || duration(dates) >= MS_PER_DAY
}

/** A short event belongs only to the day when it starts, even if it lasts past midnight */
export function isOnDay(dates: IEventDates, day: Date): boolean {
  const range = { startDate: day, endDate: addDays(day, 1) }
  return intersects(dates, range) && (isLongEvent(dates) || dates.startDate >= day)
}

/**
 * Places occurrences in a row of days, one under another when they share a day.
 * Some days may be missing in the row, e.g. weekends. The pinned occurrence is always on the top.
 */
export function layoutDayRow(
  occurrences: readonly IEventOccurrence[],
  days: readonly Date[],
  pinnedId?: OccurrenceId
): IDayRowSegment[] {
  const isPinned = ({ occurrence }: { occurrence: IEventOccurrence }) => Number(occurrence.id === pinnedId)
  const occupiedLanes: boolean[][] = days.map(() => [])

  return occurrences
    .flatMap((occurrence) => createSegment(occurrence, days) ?? [])
    .toSorted(
      (a, b) =>
        isPinned(b) - isPinned(a) ||
        a.startIndex - b.startIndex ||
        b.span - a.span ||
        compareOccurrences(a.occurrence, b.occurrence)
    )
    .map((segment) => {
      const lanes = occupiedLanes.slice(segment.startIndex, segment.startIndex + segment.span)
      let lane = 0
      while (lanes.some((occupied) => occupied[lane])) lane++
      lanes.forEach((occupied) => (occupied[lane] = true))
      return { ...segment, lane }
    })
}

/** Leaves the last lane for the "+2 more" label on the days with too many events */
export function limitDayRow(segments: readonly IDayRowSegment[], dayCount: number, maxLanes: number): ILimitedDayRow {
  const getDays = ({ startIndex, span }: IDayRowSegment) => Array.from({ length: span }, (_, i) => startIndex + i)

  const laneCounts = new Array<number>(dayCount).fill(0)
  for (const segment of segments) {
    for (const day of getDays(segment)) {
      laneCounts[day] = Math.max(laneCounts[day] ?? 0, segment.lane + 1)
    }
  }

  const hiddenCounts = new Array<number>(dayCount).fill(0)
  const visible = segments.filter((segment) => {
    const days = getDays(segment)
    const isVisible = days.every((day) => segment.lane < ((laneCounts[day] ?? 0) > maxLanes ? maxLanes - 1 : maxLanes))
    if (!isVisible) {
      days.forEach((day) => (hiddenCounts[day] = (hiddenCounts[day] ?? 0) + 1))
    }
    return isVisible
  })

  return { segments: visible, hiddenCounts }
}

function createSegment(occurrence: IEventOccurrence, days: readonly Date[]): Omit<IDayRowSegment, 'lane'> | undefined {
  const startIndex = days.findIndex((day) => isOnDay(occurrence, day))
  const endIndex = days.findLastIndex((day) => isOnDay(occurrence, day))
  const firstDay = days[startIndex]
  const lastDay = days[endIndex]
  if (!firstDay || !lastDay) return undefined

  return {
    occurrence,
    startIndex,
    span: endIndex - startIndex + 1,
    isStart: startOfDay(occurrence.startDate) >= firstDay,
    isEnd: !isOnDay(occurrence, addDays(lastDay, 1)),
  }
}
