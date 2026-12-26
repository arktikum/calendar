import type { IEventOccurrence } from '@arktikum/calendar-core'

import { getEventName } from '@/utils/event.ts'

import styles from './Event.module.css'

export interface EventContentProps {
  occurrence: IEventOccurrence
  /** Formatted time. Not set when the event takes whole days */
  time?: string
}

export function EventContent({ occurrence, time }: EventContentProps) {
  return (
    <>
      {time !== undefined && <span className={styles.time}>{time}</span>}
      <span className={styles.name}>{getEventName(occurrence.event)}</span>
    </>
  )
}
