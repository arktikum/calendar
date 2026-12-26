import type { ReactNode } from 'react'

import { CollapseIcon, List } from '@arktikum/components-react'

import { useSidebarCollapseContext } from '@/context/index.ts'

import { CategoryList } from './CategoryList.tsx'
import { MiniMonth } from './MiniMonth.tsx'
import styles from './Sidebar.module.css'

import '@/styles/components-react.css'

export interface SidebarProps {
  className?: string
  variant?: 'island' | 'default'
  title?: string
  headerActions?: ReactNode
  collapseIcon?: ReactNode
  minWidth?: number
  maxWidth?: number
  onWidthChange?: (width: number) => void
  width?: number
  /** Extra content below the categories */
  children?: ReactNode
}

export function Sidebar({
  className,
  title = 'Calendar',
  variant,
  headerActions,
  collapseIcon,
  minWidth = 200,
  maxWidth = 400,
  onWidthChange,
  width,
  children,
}: SidebarProps) {
  const sidebarCollapse = useSidebarCollapseContext()

  if (sidebarCollapse?.collapsible === true && sidebarCollapse.collapsed) {
    return null
  }

  const sections = [
    { id: 'month', content: <MiniMonth /> },
    { id: 'categories', content: <CategoryList /> },
    { id: 'children', content: children },
  ]

  return (
    <List
      className={`${styles.sidebar} ${className ?? ''}`}
      variant={variant}
      items={sections}
      getItemId={({ id }) => id}
      renderItem={({ content }) => content}
      title={title}
      headerActions={headerActions}
      collapsible={sidebarCollapse?.collapsible === true}
      collapsed={false}
      onCollapse={sidebarCollapse?.collapse}
      collapseIcon={collapseIcon ?? <CollapseIcon />}
      minWidth={minWidth}
      maxWidth={maxWidth}
      onWidthChange={onWidthChange}
      width={width}
    />
  )
}
