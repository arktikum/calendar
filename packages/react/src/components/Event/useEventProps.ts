import type { IEventOccurrence, ISlot } from '@arktikum/calendar-core'
import type { HTMLAttributes } from 'react'

import { useInteractionContext } from '@/context/index.ts'
import { useCalendar } from '@/hooks/index.ts'
import { getOccurrenceAttributes } from '@/utils/anchor.ts'

/** Behavior that all kinds of events have in common. The slot is where the event is, if there is another one below it */
export function useEventProps(occurrence: IEventOccurrence, slot?: ISlot): HTMLAttributes<HTMLElement> {
  const controller = useCalendar()
  const { startMove } = useInteractionContext()

  const select = () => {
    // The draft is already open in the editor
    if (!controller.draft) controller.selectOccurrence(occurrence.id)
  }

  return {
    ...getOccurrenceAttributes(occurrence.id),
    role: 'button',
    tabIndex: 0,
    onPointerDown: (e) => startMove(e, occurrence, slot),
    onClick: select,
    onDoubleClick: () => {
      if (!controller.draft && controller.isEditable(occurrence.event)) controller.startEditing(occurrence)
    },
    onKeyDown: (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return

      e.preventDefault()
      select()
    },
  }
}
