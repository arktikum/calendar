import type { IEventDates } from '@arktikum/calendar-core'

import { getLastDay, getMinuteOfDay, parseDate, startOfDay, toDateString } from '@arktikum/calendar-core'

import { useCalendarView } from '@/hooks/index.ts'
import { changeAllDay, changeEnd, changeStart } from '@/utils/editDates.ts'

import styles from './EventEditor.module.css'
import { ValueInput } from './ValueInput.tsx'

export interface DatesFieldProps {
  dates: IEventDates
  /** When false, the length can't be changed. True by default */
  resizable?: boolean
  onChange: (dates: IEventDates) => void
}

/** The fields of an event editor for the start, the end and whether the event takes whole days */
export function DatesField({ dates, resizable = true, onChange }: DatesFieldProps) {
  const { config } = useCalendarView()
  const { startDate, endDate, allDay } = dates
  const endDay = allDay ? getLastDay(dates) : startOfDay(endDate)

  const start = { day: toDateString(startDate), time: toTimeString(startDate) }
  const end = { day: toDateString(endDay), time: toTimeString(endDate) }

  // An event can be passed as the dates, but its other fields must not get into the changes
  const change = ({ startDate, endDate, allDay }: IEventDates) => onChange({ startDate, endDate, allDay })
  const setStart = ({ day, time }: typeof start) => change(changeStart(dates, parseDate(`${day}T${time}`)))
  const setEnd = ({ day, time }: typeof end) => change(changeEnd(dates, parseDate(allDay ? day : `${day}T${time}`)))

  return (
    <div className={styles.fields}>
      <label className={styles.checkbox}>
        <input
          type="checkbox"
          checked={allDay}
          onChange={(e) => change(changeAllDay(dates, e.target.checked, config, resizable))}
        />
        All day
      </label>

      <span className={styles.label}>Starts</span>
      <div className={styles.row}>
        <ValueInput
          type="date"
          label="Start date"
          value={start.day}
          onChange={(day) => setStart({ ...start, day })}
        />
        {!allDay && (
          <ValueInput
            type="time"
            label="Start time"
            value={start.time}
            onChange={(time) => setStart({ ...start, time })}
          />
        )}
      </div>

      {resizable && (
        <>
          <span className={styles.label}>Ends</span>
          <div className={styles.row}>
            <ValueInput
              type="date"
              label="End date"
              value={end.day}
              onChange={(day) => setEnd({ ...end, day })}
            />
            {!allDay && (
              <ValueInput
                type="time"
                label="End time"
                value={end.time}
                onChange={(time) => setEnd({ ...end, time })}
              />
            )}
          </div>
        </>
      )}
    </div>
  )
}

function toTimeString(date: Date): string {
  const minute = getMinuteOfDay(date)
  return [Math.floor(minute / 60), minute % 60].map((value) => String(value).padStart(2, '0')).join(':')
}
