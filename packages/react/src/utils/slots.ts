import type { ISlot } from '@arktikum/calendar-core'

import { MINUTES_PER_DAY, parseDate, toDateString } from '@arktikum/calendar-core'

export interface IPoint {
  readonly x: number
  readonly y: number
}

const DAY_ATTRIBUTE = 'data-day'
const TIME_ATTRIBUTE = 'data-has-time'

/** Marks an element as a place where events can be created and dropped */
export function getSlotAttributes(day: Date, hasTime = false): Record<string, string | undefined> {
  return { [DAY_ATTRIBUTE]: toDateString(day), [TIME_ATTRIBUTE]: hasTime ? '' : undefined }
}

export function findSlot(root: Element, { x, y }: IPoint): ISlot | null {
  // Events lie on top of the slots
  const element = root.ownerDocument
    .elementsFromPoint(x, y)
    .find((element) => element.hasAttribute(DAY_ATTRIBUTE) && root.contains(element))
  const day = element?.getAttribute(DAY_ATTRIBUTE)
  if (!element || !day) return null

  const { top, height } = element.getBoundingClientRect()
  return {
    day: parseDate(day),
    minute: element.hasAttribute(TIME_ATTRIBUTE) ? ((y - top) / height) * MINUTES_PER_DAY : null,
  }
}
