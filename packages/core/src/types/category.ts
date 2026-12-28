/**
 * Unique identifier for event categories
 */
export type CategoryId = string | number

/**
 * How events of a category look: in its color, or gray with an outline, e.g. when they are done
 */
export type CategoryStyle = 'colored' | 'muted'

/**
 * A category that groups and colors events, like one of "My calendars" in Google Calendar
 */
export interface IEventCategory {
  readonly id: CategoryId
  title: string
  color: string // hex color, e.g. '#8b5cf6'
  /** 'colored' by default */
  style?: CategoryStyle
}

export type IEventCategoryUpdate = Partial<Omit<IEventCategory, 'id'>>
