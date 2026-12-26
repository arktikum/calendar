import type { ComponentType } from 'react'

import type {
  ContainerProps,
  EventContentProps,
  EventDetailsProps,
  EventEditorProps,
  SidebarProps,
  ToolbarProps,
  ViewProps,
} from '@/components/index.ts'

/**
 * Section-level components that can be replaced on a per-instance basis via
 * `<Calendar components={...} />`.
 */
export interface CalendarComponents {
  Container?: ComponentType<ContainerProps>
  Toolbar?: ComponentType<ToolbarProps>
  Sidebar?: ComponentType<SidebarProps>
  View?: ComponentType<ViewProps>
  /** What is written inside of an event in the month, week and day views */
  EventContent?: ComponentType<EventContentProps>
  /** Content of the popover with the selected event */
  EventDetails?: ComponentType<EventDetailsProps>
  /** Content of the popover where an event is created or edited */
  EventEditor?: ComponentType<EventEditorProps>
}
