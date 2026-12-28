/**
 * @arktikum/calendar-react - React UI components for calendars
 *
 * A React library wrapping @arktikum/calendar-core with composable,
 * themeable month, week, day and agenda views.
 *
 * @example
 * ```tsx
 * import { createCalendar } from '@arktikum/calendar-core'
 * import { Calendar } from '@arktikum/calendar-react'
 * import '@arktikum/calendar-react/styles.css'
 *
 * const calendar = createCalendar()
 *
 * function App() {
 *   return (
 *     <Calendar controller={calendar}>
 *       <Calendar.Toolbar />
 *       <Calendar.Container>
 *         <Calendar.Sidebar />
 *         <Calendar.View />
 *       </Calendar.Container>
 *     </Calendar>
 *   )
 * }
 * ```
 */

// Themes
import '@/styles/theme.css'
import '@/styles/themes/dark.css'

// Components
export {
  AgendaView,
  Calendar,
  CategoryList,
  Container,
  DatesField,
  EventContent,
  EventDetails,
  EventEditor,
  MiniMonth,
  MonthView,
  Navigation,
  Sidebar,
  TimeGridView,
  Toolbar,
  View,
  ViewSwitcher,
} from '@/components/index.ts'
export type {
  CalendarProps,
  ContainerProps,
  DatesFieldProps,
  EventContentProps,
  EventDetailsProps,
  EventEditorProps,
  SidebarProps,
  ToolbarProps,
  ViewProps,
} from '@/components/index.ts'

export type { CalendarComponents } from '@/types/components.ts'

// Context
export {
  CalendarProvider,
  InteractionProvider,
  SidebarCollapseProvider,
  useCalendarContext,
  useInteractionContext,
  useSidebarCollapseContext,
} from '@/context/index.ts'
export type {
  CalendarContextValue,
  CalendarProviderProps,
  InteractionContextValue,
  InteractionProviderProps,
  SidebarCollapseContextValue,
  SidebarCollapseProviderProps,
} from '@/context/index.ts'

// Hooks
export {
  useCalendar,
  useCalendarUpdates,
  useCalendarView,
  useCategories,
  useDateFormatter,
  useDraft,
  useOccurrences,
  useSelectedOccurrence,
  useSidebarCollapse,
} from '@/hooks/index.ts'
export type { UseCalendarViewResult, UseSidebarCollapseOptions, UseSidebarCollapseResult } from '@/hooks/index.ts'

export type { DateFormatter } from '@/utils/dateFormatter.ts'
