import type { EventEdge, IEventOccurrence } from '@arktikum/calendar-core'

import { useInteractionContext } from '@/context/index.ts'
import { cx } from '@/utils/classNames.ts'

import styles from './Event.module.css'

export interface ResizeHandleProps {
  occurrence: IEventOccurrence
  edge: EventEdge
}

export function ResizeHandle({ occurrence, edge }: ResizeHandleProps) {
  const { startResize } = useInteractionContext()

  return (
    <span
      className={cx(styles.handle, edge === 'start' ? styles.handleStart : styles.handleEnd)}
      onPointerDown={(e) => {
        e.stopPropagation()
        startResize(e, occurrence, edge)
      }}
    />
  )
}
