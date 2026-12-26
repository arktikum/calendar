import { useCalendarContext, useInteractionContext } from '@/context/index.ts'
import { useDateFormatter, useDraft, useSelectedOccurrence } from '@/hooks/index.ts'
import { getHiddenEventsSelector, getOccurrenceSelector } from '@/utils/anchor.ts'
import { getDraftOccurrence } from '@/utils/draft.ts'
import { getEventName } from '@/utils/event.ts'

import { DayEvents } from './DayEvents.tsx'
import { EventDetails } from './EventDetails.tsx'
import { EventEditor } from './EventEditor.tsx'
import { Popover } from './Popover.tsx'
import { ScopeDialog } from './ScopeDialog.tsx'

/**
 * Everything that opens on top of the calendar
 */
export function Popovers() {
  const { components } = useCalendarContext()
  const { isDragging, expandedDay, expandDay, scopeQuestion } = useInteractionContext()
  const draft = useDraft()
  const selectedOccurrence = useSelectedOccurrence()
  const format = useDateFormatter()

  const Details = components?.EventDetails ?? EventDetails
  const Editor = components?.EventEditor ?? EventEditor

  return (
    <>
      {expandedDay && (
        <Popover
          key={`day ${expandedDay.getTime()}`}
          kind="day"
          anchor={getHiddenEventsSelector(expandedDay)}
          label={format.fullDate(expandedDay)}
        >
          <DayEvents
            day={expandedDay}
            onClose={() => expandDay(null)}
          />
        </Popover>
      )}
      {selectedOccurrence && !draft && !isDragging && (
        <Popover
          key={`details ${selectedOccurrence.id}`}
          kind="event"
          anchor={getOccurrenceSelector(selectedOccurrence.id)}
          label={getEventName(selectedOccurrence.event)}
        >
          <Details occurrence={selectedOccurrence} />
        </Popover>
      )}
      {draft && !isDragging && !scopeQuestion && (
        <Popover
          key={`editor ${getDraftOccurrence(draft).id}`}
          kind="event"
          anchor={getOccurrenceSelector(getDraftOccurrence(draft).id)}
          label={draft.occurrence ? 'Edit event' : 'New event'}
        >
          <Editor draft={draft} />
        </Popover>
      )}
      {scopeQuestion && <ScopeDialog {...scopeQuestion} />}
    </>
  )
}
