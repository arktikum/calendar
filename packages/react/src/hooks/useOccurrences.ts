import type { IEventOccurrence, OccurrenceId } from '@arktikum/calendar-core'

import { useMemo } from 'react'

import { getDraftOccurrence } from '@/utils/draft.ts'

import { useCalendarUpdates } from './useCalendar.ts'

const UPDATES = [
  'events:added',
  'events:hydrated',
  'events:updated',
  'events:removed',
  'categories:changed',
  'view:changed',
  'config:changed',
  'draft:changed',
] as const

const ACTIVE_UPDATES = [...UPDATES, 'selection:changed'] as const

/**
 * Subscribe to the events of the visible days. The draft looks like it has already been saved.
 */
export function useOccurrences(): readonly IEventOccurrence[] {
  const { visibleOccurrences, draft } = useCalendarUpdates(UPDATES)

  return useMemo(() => {
    if (!draft) return visibleOccurrences

    const occurrence = getDraftOccurrence(draft)
    return [...visibleOccurrences.filter(({ id }) => id !== occurrence.id), occurrence]
  }, [visibleOccurrences, draft])
}

/**
 * Subscribe to the event that the user works with: the draft or the selected one.
 */
export function useActiveOccurrenceId(): OccurrenceId | undefined {
  const { draft, selectedOccurrence } = useCalendarUpdates(ACTIVE_UPDATES)
  return draft ? getDraftOccurrence(draft).id : selectedOccurrence?.id
}

/**
 * Subscribe to the selected event.
 */
export function useSelectedOccurrence(): IEventOccurrence | undefined {
  return useCalendarUpdates(ACTIVE_UPDATES).selectedOccurrence
}
