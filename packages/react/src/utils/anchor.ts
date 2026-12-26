import type { OccurrenceId } from '@arktikum/calendar-core'

import { toDateString } from '@arktikum/calendar-core'

import type { IRect } from './popoverPosition.ts'
import type { IPoint } from './slots.ts'

const OCCURRENCE_ATTRIBUTE = 'data-occurrence-id'
const HIDDEN_EVENTS_ATTRIBUTE = 'data-hidden-events'

export function getOccurrenceAttributes(id: OccurrenceId): Record<string, string> {
  return { [OCCURRENCE_ATTRIBUTE]: id }
}

export function getHiddenEventsAttributes(day: Date): Record<string, string> {
  return { [HIDDEN_EVENTS_ATTRIBUTE]: toDateString(day) }
}

export function getOccurrenceSelector(id: OccurrenceId): string {
  return `[${OCCURRENCE_ATTRIBUTE}="${CSS.escape(id)}"]`
}

export function getHiddenEventsSelector(day: Date): string {
  return `[${HIDDEN_EVENTS_ATTRIBUTE}="${toDateString(day)}"]`
}

/** An event over several weeks consists of many elements. The user looks at the one that is under the pointer */
export function findAnchor(root: Element, selector: string, pointer: IPoint | null): IRect {
  const rects = [...root.querySelectorAll(selector)].map((element) => element.getBoundingClientRect())
  const clicked = pointer && rects.find((rect) => contains(rect, pointer))
  return clicked ?? rects[0] ?? getCenter(root.getBoundingClientRect())
}

function contains({ left, right, top, bottom }: IRect, { x, y }: IPoint): boolean {
  return x >= left && x <= right && y >= top && y <= bottom
}

function getCenter({ left, top, width, height }: IRect): IRect {
  const x = left + width / 2
  const y = top + height / 4
  return { left: x, right: x, top: y, bottom: y, width: 0, height: 0 }
}
