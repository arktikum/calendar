/**
 * Splitting of recurring events, when only some of the occurrences are changed or removed.
 */

import type { IEventInput, IEventOccurrence, IEventUpdate, IRecurrence, RecurrenceScope } from '@/types/index.ts'

import { countOccurrencesBefore, hasOccurrences } from '@/calculations/occurrences.ts'
import { addDays, differenceInDays, parseDate, startOfDay } from '@/utils/date.ts'

/** The recurrence without the given occurrences. Undefined when nothing is left of it */
export function excludeOccurrences(
  { event, startDate }: IEventOccurrence,
  recurrence: IRecurrence,
  scope: Exclude<RecurrenceScope, 'all'>
): IRecurrence | undefined {
  const day = startOfDay(startDate)
  const rest: IRecurrence =
    scope === 'this'
      ? { ...recurrence, excludedDates: [...(recurrence.excludedDates ?? []), day] }
      : { ...recurrence, count: undefined, until: addDays(day, -1) }

  return hasOccurrences(event, rest) ? rest : undefined
}

/** A separate event in place of the given occurrences */
export function detachOccurrences(
  { event, startDate, endDate, allDay }: IEventOccurrence,
  recurrence: IRecurrence,
  scope: Exclude<RecurrenceScope, 'all'>
): IEventInput {
  const { count, excludedDates } = recurrence
  return {
    ...event,
    id: undefined,
    startDate,
    endDate,
    allDay,
    recurrence:
      scope === 'this'
        ? undefined
        : {
            ...recurrence,
            count: count && count - countOccurrencesBefore(event, recurrence, startDate),
            excludedDates: excludedDates?.filter((date) => date >= startOfDay(startDate)),
          },
  }
}

/** Turns changes of one occurrence into the same changes of the whole series */
export function toSeriesUpdate(occurrence: IEventOccurrence, updates: IEventUpdate): IEventUpdate {
  const { startDate, endDate, recurrence } = updates

  // The only event left takes the place of the changed occurrence, not of the first one
  if (recurrence === null) {
    return { ...updates, startDate: startDate ?? occurrence.startDate, endDate: endDate ?? occurrence.endDate }
  }

  const days = differenceInDays(occurrence.startDate, occurrence.event.startDate)
  return {
    ...updates,
    startDate: startDate === undefined ? undefined : addDays(parseDate(startDate), days),
    endDate: endDate === undefined ? undefined : addDays(parseDate(endDate), days),
  }
}
