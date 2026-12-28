import type { IEventOccurrence, RecurrenceScope } from '@arktikum/calendar-core'
import type { ReactNode, RefObject } from 'react'

import { getDatesAt } from '@arktikum/calendar-core'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

import type { UseEventDragResult } from '@/hooks/useEventDrag.ts'
import type { ScopeQuestion } from '@/hooks/useScopeQuestion.ts'
import type { IPoint } from '@/utils/slots.ts'

import { useCalendar } from '@/hooks/useCalendar.ts'
import { useEventDrag } from '@/hooks/useEventDrag.ts'
import { useScopeQuestion } from '@/hooks/useScopeQuestion.ts'
import { getOccurrenceSelector } from '@/utils/anchor.ts'
import { getDraftOccurrence, isDraftWorthSaving } from '@/utils/draft.ts'
import { findSlot } from '@/utils/slots.ts'

const ALL_SCOPES: readonly RecurrenceScope[] = ['this', 'following', 'all']

export interface InteractionContextValue extends UseEventDragResult {
  /** Where the user pressed the pointer last time */
  pointerRef: RefObject<IPoint>
  scopeQuestion: ScopeQuestion | null
  /** The day whose events are shown in a popover, because they don't fit in the view */
  expandedDay: Date | null
  expandDay: (day: Date | null) => void
  createAt: (e: React.MouseEvent) => void
  /** For recurring events, asks which occurrences to change */
  saveDraft: () => void
  /** Asks the user first when the event is recurring or the calendar has `confirmRemoval` */
  removeOccurrence: (occurrence: IEventOccurrence) => void
  /** Closes the popovers that don't contain the pressed element */
  closePopoversOutside: (e: Pick<PointerEvent, 'clientX' | 'clientY' | 'target'>) => void
  /** Closes the top popover. Returns false when there is nothing to close */
  closePopover: () => boolean
}

const InteractionContext = createContext<InteractionContextValue | null>(null)

export interface InteractionProviderProps {
  children: ReactNode
}

export function InteractionProvider({ children }: InteractionProviderProps) {
  const controller = useCalendar()
  const { scopeQuestion, askScope } = useScopeQuestion()
  const [expandedDay, expandDay] = useState<Date | null>(null)
  const pointerRef = useRef<IPoint | null>(null)
  const wasPopoverClosedRef = useRef(false)
  const isConfirmingRef = useRef(false)

  useEffect(() => controller.on('view:changed', () => expandDay(null)), [controller])

  const saveDraft = useCallback(
    (onCancel?: () => void) => {
      const { draft } = controller
      if (!draft?.occurrence?.event.recurrence) {
        controller.saveDraft()
        return
      }

      askScope({
        title: 'Change recurring event',
        // The way the event repeats can't be changed for only one occurrence
        scopes: draft.changes.recurrence === undefined ? ALL_SCOPES : ['following', 'all'],
        onAnswer: (scope) => {
          // The app could start another draft in the meantime, e.g. from its own toolbar
          if (scope) controller.saveDraft(scope, draft)
          else if (controller.draft === draft) onCancel?.()
        },
      })
    },
    [controller, askScope]
  )

  const confirmAndRemove = useCallback(
    async (occurrence: IEventOccurrence, scope?: RecurrenceScope) => {
      const { confirmRemoval } = controller.config
      if (confirmRemoval) {
        isConfirmingRef.current = true
        try {
          if (!(await confirmRemoval(occurrence.event))) return
        } finally {
          isConfirmingRef.current = false
        }
      }

      // The editor stays open until this moment, so the user can go back to it
      if (controller.draft?.occurrence?.id === occurrence.id) controller.discardDraft()
      controller.removeOccurrence(occurrence, scope)
    },
    [controller]
  )

  const removeOccurrence = useCallback(
    (occurrence: IEventOccurrence) => {
      if (isConfirmingRef.current) return
      if (!occurrence.event.recurrence) {
        void confirmAndRemove(occurrence)
        return
      }

      askScope({
        title: 'Delete recurring event',
        scopes: ALL_SCOPES,
        onAnswer: (scope) => {
          if (scope) void confirmAndRemove(occurrence, scope)
        },
      })
    },
    [confirmAndRemove, askScope]
  )

  const drag = useEventDrag(saveDraft)

  // The list of events would cover the days where the event can be dropped
  useEffect(() => {
    if (drag.isDragging) expandDay(null)
  }, [drag.isDragging])

  const createAt = useCallback(
    (e: React.MouseEvent) => {
      const { config } = controller
      // The first click outside of a popover only closes it
      if (e.target !== e.currentTarget || !config.editable || wasPopoverClosedRef.current) return

      const slot = findSlot(e.currentTarget, { x: e.clientX, y: e.clientY })
      if (slot) controller.startDraft(getDatesAt(slot, config))
    },
    [controller]
  )

  const closePopoversOutside = useCallback<InteractionContextValue['closePopoversOutside']>(
    ({ target: pressedElement, clientX, clientY }) => {
      const target = pressedElement as Element
      pointerRef.current = { x: clientX, y: clientY }
      wasPopoverClosedRef.current = false
      // The question has to be answered first
      if (scopeQuestion || isConfirmingRef.current) return

      const { draft, selectedOccurrence } = controller
      const occurrence = draft ? getDraftOccurrence(draft) : selectedOccurrence
      if (occurrence && !target.closest(`[data-popover="event"], ${getOccurrenceSelector(occurrence.id)}`)) {
        wasPopoverClosedRef.current = true
        if (!draft) controller.clearSelection()
        else if (isDraftWorthSaving(draft)) saveDraft()
        else controller.discardDraft()
      }

      if (expandedDay && !target.closest('[data-popover]')) {
        wasPopoverClosedRef.current = true
        expandDay(null)
      }
    },
    [controller, expandedDay, saveDraft, scopeQuestion]
  )

  const closePopover = useCallback(() => {
    if (scopeQuestion) scopeQuestion.onAnswer(null)
    else if (controller.draft) controller.discardDraft()
    else if (controller.selectedOccurrence) controller.clearSelection()
    else if (expandedDay) expandDay(null)
    else return false
    return true
  }, [controller, expandedDay, scopeQuestion])

  const value = useMemo<InteractionContextValue>(
    () => ({
      ...drag,
      pointerRef,
      scopeQuestion,
      expandedDay,
      expandDay,
      createAt,
      saveDraft: () => saveDraft(),
      removeOccurrence,
      closePopoversOutside,
      closePopover,
    }),
    [drag, scopeQuestion, expandedDay, createAt, saveDraft, removeOccurrence, closePopoversOutside, closePopover]
  )

  return <InteractionContext.Provider value={value}>{children}</InteractionContext.Provider>
}

export function useInteractionContext(): InteractionContextValue {
  const context = useContext(InteractionContext)
  if (!context) {
    throw new Error('useInteractionContext must be used within an InteractionProvider')
  }
  return context
}
