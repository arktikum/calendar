import type { ReactNode } from 'react'

import { Button, ExpandIcon, IconButton } from '@arktikum/components-react'

import { PlusIcon } from '@/components/icons/index.ts'
import { useSidebarCollapseContext } from '@/context/index.ts'
import { useCalendar, useCalendarView } from '@/hooks/index.ts'

import { Navigation } from './Navigation.tsx'
import styles from './Toolbar.module.css'
import { ViewSwitcher } from './ViewSwitcher.tsx'

export interface ToolbarProps {
  className?: string
  /** Extra actions at the end of the toolbar */
  children?: ReactNode
}

export function Toolbar({ className, children }: ToolbarProps) {
  const controller = useCalendar()
  const { config } = useCalendarView()
  const sidebarCollapse = useSidebarCollapseContext()
  const isExpandable = sidebarCollapse?.collapsible === true && sidebarCollapse.collapsed

  return (
    <div className={`${styles.toolbar} ${className ?? ''}`}>
      {isExpandable && (
        <IconButton
          title="Expand sidebar"
          aria-label="Expand sidebar"
          onClick={sidebarCollapse.expand}
        >
          <ExpandIcon />
        </IconButton>
      )}
      <Navigation />
      <div className={styles.actions}>
        {config.editable && (
          <Button
            className={styles.create}
            onClick={() => controller.startDraft()}
          >
            <PlusIcon />
            New event
          </Button>
        )}
        <ViewSwitcher />
        {children}
      </div>
    </div>
  )
}
