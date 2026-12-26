import type { IPoint } from './slots.ts'

export type IRect = Pick<DOMRect, 'bottom' | 'height' | 'left' | 'right' | 'top' | 'width'>

const GAP = 8

/** Puts the popover beside the anchor, or below or above it when there isn't enough space or the anchor is wide */
export function getPopoverPosition(popover: Pick<IRect, 'height' | 'width'>, anchor: IRect, bounds: IRect): IPoint {
  const fitX = (x: number) => clamp(x, bounds.left + GAP, bounds.right - GAP - popover.width)
  const fitY = (y: number) => clamp(y, bounds.top + GAP, bounds.bottom - GAP - popover.height)

  const right = anchor.right + GAP
  if (fitX(right) === right) return { x: right, y: fitY(anchor.top) }

  const left = anchor.left - GAP - popover.width
  if (fitX(left) === left && anchor.width <= popover.width) return { x: left, y: fitY(anchor.top) }

  const below = anchor.bottom + GAP
  const above = anchor.top - GAP - popover.height
  return { x: fitX(anchor.left), y: fitY(fitY(below) === below ? below : above) }
}

/** The minimum wins, so the beginning of a popover stays visible when there isn't enough space for all of it */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max))
}
