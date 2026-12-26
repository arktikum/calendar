import type { IEventDraft, IEventUpdate } from '@arktikum/calendar-core'

import { Button, Select } from '@arktikum/components-react'
import { useEffect, useRef } from 'react'

import { useInteractionContext } from '@/context/index.ts'
import { useCalendar, useCategories } from '@/hooks/index.ts'
import { cx } from '@/utils/classNames.ts'
import { getColorStyle, getEventColor } from '@/utils/event.ts'

import { DatesField } from './DatesField.tsx'
import styles from './EventEditor.module.css'
import { RecurrenceField } from './RecurrenceField.tsx'

const NO_CATEGORY = 'none'

export interface EventEditorProps {
  draft: IEventDraft
}

export function EventEditor({ draft }: EventEditorProps) {
  const controller = useCalendar()
  const { saveDraft, removeOccurrence } = useInteractionContext()
  const categories = useCategories()
  const nameRef = useRef<HTMLInputElement>(null)

  const { event, occurrence } = draft
  const update = (updates: IEventUpdate) => controller.updateDraft(updates)
  const categoryIndex = categories.findIndex(({ id }) => id === event.categoryId)

  useEffect(() => nameRef.current?.focus({ preventScroll: true }), [])

  return (
    <form
      className={styles.editor}
      onSubmit={(e) => {
        e.preventDefault()
        saveDraft()
      }}
    >
      <input
        ref={nameRef}
        className={styles.name}
        placeholder="Add title"
        aria-label="Title"
        value={event.name}
        onChange={(e) => update({ name: e.target.value })}
      />
      <div className={styles.fields}>
        <DatesField
          dates={event}
          onChange={({ startDate, endDate, allDay }) => update({ startDate, endDate, allDay })}
        />

        <span className={cx(styles.label, styles.labelTop)}>Repeat</span>
        <RecurrenceField
          startDate={event.startDate}
          recurrence={event.recurrence}
          onChange={(recurrence) => update({ recurrence })}
        />

        {categories.length > 0 && (
          <>
            <span className={styles.label}>Category</span>
            <Select
              width="fullWidth"
              aria-label="Category"
              value={categoryIndex < 0 ? NO_CATEGORY : categoryIndex}
              selectedLabel={
                <span
                  className={styles.category}
                  style={getColorStyle(getEventColor(controller, event))}
                >
                  {categories[categoryIndex]?.title ?? 'No category'}
                </span>
              }
              onChange={(e) => update({ categoryId: categories[Number(e.target.value)]?.id ?? null })}
            >
              <option value={NO_CATEGORY}>No category</option>
              {categories.map(({ id, title }, index) => (
                <option
                  key={id}
                  value={index}
                >
                  {title}
                </option>
              ))}
            </Select>
          </>
        )}

        <span className={styles.label}>Location</span>
        <input
          className={styles.input}
          placeholder="Add location"
          aria-label="Location"
          value={event.location ?? ''}
          onChange={(e) => update({ location: e.target.value || null })}
        />

        <span className={cx(styles.label, styles.labelTop)}>Description</span>
        <textarea
          className={styles.input}
          placeholder="Add description"
          aria-label="Description"
          value={event.description ?? ''}
          onChange={(e) => update({ description: e.target.value || null })}
        />
      </div>
      <div className={styles.footer}>
        {occurrence ? (
          <Button
            onClick={() => {
              controller.discardDraft()
              removeOccurrence(occurrence)
            }}
          >
            Delete
          </Button>
        ) : (
          <span />
        )}
        <Button onClick={() => controller.discardDraft()}>Cancel</Button>
        <Button
          type="submit"
          className={styles.save}
        >
          Save
        </Button>
      </div>
    </form>
  )
}
