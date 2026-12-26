import type { IEventDraft, IEventOccurrence } from '@arktikum/calendar-core'

import { toOccurrence } from '@arktikum/calendar-core'

/** The draft as it should be shown among other events, in place of the edited occurrence */
export function getDraftOccurrence({ event, occurrence }: IEventDraft): IEventOccurrence {
  const draft = toOccurrence(event)
  return occurrence ? { ...draft, id: occurrence.id } : draft
}

/** An event without a name was most likely created by accident */
export function isDraftWorthSaving({ event, occurrence, changes }: IEventDraft): boolean {
  return occurrence ? Object.keys(changes).length > 0 : event.name.trim() !== ''
}
