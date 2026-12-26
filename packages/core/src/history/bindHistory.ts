import type { CalendarController } from '@/controller/index.ts'
import type { IHistory, IHistoryAction, IWritableHistory } from '@/history/history.ts'
import type { ICalendarEvent, ICalendarEventMap, IEventChange, IEventUpdate } from '@/types/index.ts'

import { createHistory } from '@/history/history.ts'

export interface IBoundHistory extends IHistory {
  dispose(): void
}

export function bindHistory(controller: CalendarController): IBoundHistory {
  return bindToHistory(controller, createHistory())
}

export function bindToHistory(
  controller: CalendarController,
  history: IWritableHistory<CalendarController>
): IBoundHistory {
  const unsubscribes = [
    controller.on('events:added', (added) => history.push(addAction(added))),
    controller.on('events:updated', ({ change }) => history.push(updateAction(change))),
    controller.on('events:removed', ({ events }) => history.push(removeAction(events))),
    controller.on('events:hydrated', () => history.clear()),
  ]

  return {
    back: () => history.back(controller),
    forward: () => history.forward(controller),
    dispose: () => unsubscribes.forEach((unsubscribe) => unsubscribe()),
  }
}

function addAction({ events, splitFrom }: ICalendarEventMap['events:added']): IHistoryAction<CalendarController> {
  return {
    kind: splitFrom === undefined ? 'add' : 'split',
    undo: (controller: CalendarController) => controller.removeEvents(events.map(({ id }) => id)),
    redo: (controller: CalendarController) => controller.addEvents(events),
  }
}

function removeAction(events: readonly ICalendarEvent[]): IHistoryAction<CalendarController> {
  return {
    kind: 'remove',
    undo: (controller: CalendarController) => controller.addEvents(events),
    redo: (controller: CalendarController) => controller.removeEvents(events.map(({ id }) => id)),
  }
}

function updateAction({ previous, current }: IEventChange): IHistoryAction<CalendarController> {
  const update: IHistoryAction<CalendarController> = {
    kind: 'update',
    undo: (controller: CalendarController) => controller.updateEvent(current.id, toUpdate(previous)),
    redo: (controller: CalendarController) => controller.updateEvent(current.id, toUpdate(current)),
  }
  // Changing a part of a recurring event updates the series and then adds the changed part. It is one step for the user.
  return { ...update, merge: (next) => (next.kind === 'split' ? joinActions(update, next) : undefined) }
}

function joinActions(
  first: IHistoryAction<CalendarController>,
  second: IHistoryAction<CalendarController>
): IHistoryAction<CalendarController> {
  return {
    kind: second.kind,
    undo: (controller: CalendarController) => {
      second.undo(controller)
      first.undo(controller)
    },
    redo: (controller: CalendarController) => {
      first.redo(controller)
      second.redo(controller)
    },
  }
}

/** Sets every field, so the event looks exactly the same after the update */
function toUpdate(event: ICalendarEvent): IEventUpdate {
  return {
    ...event,
    categoryId: event.categoryId ?? null,
    location: event.location ?? null,
    description: event.description ?? null,
    recurrence: event.recurrence ?? null,
  }
}
