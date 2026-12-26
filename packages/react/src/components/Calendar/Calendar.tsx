import type { CalendarController, EventId } from '@arktikum/calendar-core'
import type { ReactNode } from 'react'

import type { SidebarProps } from '@/components/Sidebar/index.ts'
import type { ToolbarProps } from '@/components/Toolbar/index.ts'
import type { CalendarComponents } from '@/types/components.ts'

import { Popovers } from '@/components/Popover/index.ts'
import { Sidebar } from '@/components/Sidebar/index.ts'
import { Toolbar } from '@/components/Toolbar/index.ts'
import {
  CalendarProvider,
  InteractionProvider,
  SidebarCollapseProvider,
  useCalendarContext,
  useInteractionContext,
} from '@/context/index.ts'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts.ts'
import { cx } from '@/utils/classNames.ts'
import { ROOT_CLASS_NAME } from '@/utils/root.ts'

import type { ContainerProps } from './Container.tsx'
import type { ViewProps } from './View.tsx'

import styles from './Calendar.module.css'
import { Container } from './Container.tsx'
import { View } from './View.tsx'

export interface CalendarProps {
  controller: CalendarController
  children?: ReactNode
  className?: string
  components?: CalendarComponents
  sidebarCollapsible?: boolean
  defaultSidebarCollapsed?: boolean
  /** When set, the title of the selected event becomes a link */
  onEventNavigation?: (eventId: EventId) => void
}

export function Calendar({
  controller,
  children,
  className,
  components,
  sidebarCollapsible = true,
  defaultSidebarCollapsed = false,
  onEventNavigation,
}: CalendarProps) {
  return (
    <CalendarProvider
      controller={controller}
      components={components}
      onEventNavigation={onEventNavigation}
    >
      <InteractionProvider>
        <SidebarCollapseProvider
          collapsible={sidebarCollapsible}
          defaultCollapsed={defaultSidebarCollapsed}
        >
          <Root className={className}>{children}</Root>
        </SidebarCollapseProvider>
      </InteractionProvider>
    </CalendarProvider>
  )
}

function Root({ children, className }: Pick<CalendarProps, 'children' | 'className'>) {
  const { isDragging, closePopoversOutside } = useInteractionContext()
  const handleKeyDown = useKeyboardShortcuts()

  return (
    <div
      className={cx(ROOT_CLASS_NAME, styles.calendar, isDragging && styles.dragging, className)}
      tabIndex={-1}
      onPointerDownCapture={closePopoversOutside}
      onKeyDown={handleKeyDown}
    >
      {children}
      <Popovers />
    </div>
  )
}

function SlottedContainer(props: ContainerProps) {
  const { components } = useCalendarContext()
  const Comp = components?.Container ?? Container
  return <Comp {...props} />
}

function SlottedToolbar(props: ToolbarProps) {
  const { components } = useCalendarContext()
  const Comp = components?.Toolbar ?? Toolbar
  return <Comp {...props} />
}

function SlottedSidebar(props: SidebarProps) {
  const { components } = useCalendarContext()
  const Comp = components?.Sidebar ?? Sidebar
  return <Comp {...props} />
}

function SlottedView(props: ViewProps) {
  const { components } = useCalendarContext()
  const Comp = components?.View ?? View
  return <Comp {...props} />
}

Calendar.Container = SlottedContainer
Calendar.Toolbar = SlottedToolbar
Calendar.Sidebar = SlottedSidebar
Calendar.View = SlottedView
