import type { IEventOccurrence } from '@arktikum/calendar-core'

import { IconButton } from '@arktikum/components-react'

import {
  ClockIcon,
  CloseIcon,
  DescriptionIcon,
  EditIcon,
  LocationIcon,
  RemoveIcon,
  RepeatIcon,
} from '@/components/icons/index.ts'
import { useCalendarContext, useInteractionContext } from '@/context/index.ts'
import { useCategories, useDateFormatter } from '@/hooks/index.ts'
import { getColorStyle, getEventColor, getEventName } from '@/utils/event.ts'
import { formatRecurrence } from '@/utils/recurrence.ts'

import styles from './EventDetails.module.css'

export interface EventDetailsProps {
  occurrence: IEventOccurrence
}

export function EventDetails({ occurrence }: EventDetailsProps) {
  const { controller, onEventNavigation } = useCalendarContext()
  const { removeOccurrence, closePopover } = useInteractionContext()
  const categories = useCategories()
  const format = useDateFormatter()

  const { event, startDate } = occurrence
  const { recurrence, location, description } = event
  const category = categories.find(({ id }) => id === event.categoryId)

  return (
    <div
      className={styles.details}
      style={getColorStyle(getEventColor(controller, event))}
    >
      <div className={styles.actions}>
        {controller.isEditable(event) && (
          <>
            <IconButton
              title="Edit"
              aria-label="Edit"
              onClick={() => controller.startEditing(occurrence)}
            >
              <EditIcon />
            </IconButton>
            <IconButton
              title="Delete"
              aria-label="Delete"
              onClick={() => removeOccurrence(occurrence)}
            >
              <RemoveIcon />
            </IconButton>
          </>
        )}
        <IconButton
          title="Close"
          aria-label="Close"
          onClick={closePopover}
        >
          <CloseIcon />
        </IconButton>
      </div>
      <div className={styles.title}>
        <span
          className={styles.dot}
          title={category?.title}
        />
        {onEventNavigation ? (
          <button
            type="button"
            role="link"
            className={styles.link}
            onClick={() => onEventNavigation(event.id)}
          >
            {getEventName(event)}
          </button>
        ) : (
          getEventName(event)
        )}
      </div>
      <div className={styles.field}>
        <ClockIcon />
        {format.eventDates(occurrence)}
      </div>
      {recurrence && (
        <div className={styles.field}>
          <RepeatIcon />
          {formatRecurrence(recurrence, startDate)}
        </div>
      )}
      {location && (
        <div className={styles.field}>
          <LocationIcon />
          {isLink(location) ? (
            <a
              href={location}
              target="_blank"
              rel="noreferrer"
            >
              {location}
            </a>
          ) : (
            location
          )}
        </div>
      )}
      {description && (
        <div className={styles.field}>
          <DescriptionIcon />
          <div className={styles.description}>{description}</div>
        </div>
      )}
    </div>
  )
}

function isLink(location: string): boolean {
  return /^https?:\/\/\S+$/.test(location)
}
