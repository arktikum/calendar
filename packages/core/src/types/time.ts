export interface ITimeRange {
  readonly startDate: Date
  readonly endDate: Date
}

export function duration(range: ITimeRange): number {
  return range.endDate.getTime() - range.startDate.getTime()
}

/**
 * A date without a time, e.g. '2026-01-05', is read in the local time zone
 */
export type DateInput = Date | string | number
