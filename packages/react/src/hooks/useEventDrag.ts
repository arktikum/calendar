import type { EventEdge, IEventDates, IEventOccurrence, ISlot } from '@arktikum/calendar-core'

import { getDatesBetween, moveDates, resizeDates } from '@arktikum/calendar-core'
import { useCallback, useMemo, useState } from 'react'

import { getDraftOccurrence } from '@/utils/draft.ts'
import { findCalendarRoot } from '@/utils/root.ts'
import { findSlot } from '@/utils/slots.ts'
import { trackDrag } from '@/utils/trackDrag.ts'

import { useCalendar } from './useCalendar.ts'

export interface UseEventDragResult {
  isDragging: boolean
  /** Creates an event when the user drags over an empty place */
  startCreate: (e: React.PointerEvent) => void
  /** Moves the event from the slot under the pointer, unless another one is set */
  startMove: (e: React.PointerEvent, occurrence: IEventOccurrence, startSlot?: ISlot) => void
  startResize: (e: React.PointerEvent, occurrence: IEventOccurrence, edge: EventEdge) => void
}

interface EventDrag {
  startSlot?: ISlot
  onStart: (from: ISlot) => void
  getDates: (from: ISlot, to: ISlot) => IEventDates
  onDrop?: () => void
  onCancel: () => void
}

/**
 * Drag and drop changes only the draft. The event itself changes once, after the drop.
 */
export function useEventDrag(saveDraft: (onCancel: () => void) => void): UseEventDragResult {
  const controller = useCalendar()
  const [isDragging, setIsDragging] = useState(false)

  const startDrag = useCallback(
    (e: React.PointerEvent, { startSlot, onStart, getDates, onDrop, onCancel }: EventDrag) => {
      // Touches scroll the calendar
      if (e.button !== 0 || e.pointerType === 'touch') return

      const root = findCalendarRoot(e.currentTarget)
      const from = startSlot ?? (root && findSlot(root, { x: e.clientX, y: e.clientY }))
      if (!root || !from) return

      trackDrag(e, {
        onStart: () => {
          setIsDragging(true)
          onStart(from)
        },
        onMove: (point) => {
          const to = findSlot(root, point)
          const dates = to && getDates(from, to)
          if (dates && controller.draft && !hasSameDates(dates, controller.draft.event)) {
            controller.updateDraft(dates)
          }
        },
        onDrop: () => {
          setIsDragging(false)
          onDrop?.()
        },
        onCancel: () => {
          setIsDragging(false)
          onCancel()
        },
      })
    },
    [controller]
  )

  const startCreate = useCallback(
    (e: React.PointerEvent) => {
      const { config, draft } = controller
      if (e.target !== e.currentTarget || !config.editable || draft) return

      startDrag(e, {
        onStart: (from) => controller.startDraft(getDatesBetween(from, from, config)),
        getDates: (from, to) => getDatesBetween(from, to, config),
        onCancel: () => controller.discardDraft(),
      })
    },
    [controller, startDrag]
  )

  const startEventDrag = useCallback(
    (e: React.PointerEvent, occurrence: IEventOccurrence, drag: Pick<EventDrag, 'getDates' | 'startSlot'>) => {
      const { draft } = controller
      // An event that is open in the editor stays there after it is dropped
      const isDraft = draft !== null && getDraftOccurrence(draft).id === occurrence.id
      if (!controller.isEditable(occurrence.event) || (draft && !isDraft)) return

      const { startDate, endDate, allDay } = occurrence
      startDrag(e, {
        ...drag,
        onStart: () => {
          if (!isDraft) controller.startEditing(occurrence)
        },
        onDrop: () => {
          if (isDraft || !controller.draft) return

          if (hasSameDates(controller.draft.event, occurrence)) controller.discardDraft()
          else saveDraft(() => controller.discardDraft())
        },
        onCancel: () => {
          if (isDraft) controller.updateDraft({ startDate, endDate, allDay })
          else controller.discardDraft()
        },
      })
    },
    [controller, saveDraft, startDrag]
  )

  const startMove = useCallback(
    (e: React.PointerEvent, occurrence: IEventOccurrence, startSlot?: ISlot) =>
      startEventDrag(e, occurrence, {
        startSlot,
        getDates: (from, to) => moveDates(occurrence, from, to, controller.config),
      }),
    [controller, startEventDrag]
  )

  const startResize = useCallback(
    (e: React.PointerEvent, occurrence: IEventOccurrence, edge: EventEdge) => {
      if (!controller.isResizable(occurrence.event)) return

      startEventDrag(e, occurrence, {
        getDates: (_from, to) => resizeDates(occurrence, edge, to, controller.config),
      })
    },
    [controller, startEventDrag]
  )

  return useMemo(
    () => ({ isDragging, startCreate, startMove, startResize }),
    [isDragging, startCreate, startMove, startResize]
  )
}

function hasSameDates(a: IEventDates, b: IEventDates): boolean {
  return (
    a.allDay === b.allDay &&
    a.startDate.getTime() === b.startDate.getTime() &&
    a.endDate.getTime() === b.endDate.getTime()
  )
}
