/**
 * Unique identifier for event categories
 */
export type CategoryId = string | number

/**
 * A category that groups and colors events, like one of "My calendars" in Google Calendar
 */
export interface IEventCategory {
  readonly id: CategoryId
  title: string
  color: string // hex color, e.g. '#8b5cf6'
}

export type IEventCategoryUpdate = Partial<Omit<IEventCategory, 'id'>>
