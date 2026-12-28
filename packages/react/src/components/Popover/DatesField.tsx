import type { IEventDates } from '@arktikum/calendar-core'

import { getLastDay, getMinuteOfDay, parseDate, startOfDay, toDateString } from '@arktikum/calendar-core'

import { useCalendarView } from '@/hooks/index.ts'
import { changeAllDay, changeEnd, changeStart } from '@/utils/editDates.ts'

import styles from './EventEditor.module.css'
import { ValueInput } from './ValueInput.tsx'

export interface DatesFieldProps {
  dates: IEventDates
  resizable: boolean
  onChange: (dates: IEventDates) => void
}

export function DatesField({ dates, resizable, onChange }: DatesFieldProps) {
  const { config } = useCalendarView()
  const { startDate, endDate, allDay } = dates
  const endDay = allDay ? getLastDay(dates) : startOfDay(endDate)

  const start = { day: toDateString(startDate), time: toTimeString(startDate) }
  const end = { day: toDateString(endDay), time: toTimeString(endDate) }

  const setStart = ({ day, time }: typeof start) => onChange(changeStart(dates, parseDate(`${day}T${time}`)))
  const setEnd = ({ day, time }: typeof end) => onChange(changeEnd(dates, parseDate(allDay ? day : `${day}T${time}`)))

  return (
    <>
      <label className={styles.checkbox}>
        <input
          type="checkbox"
          checked={allDay}
          onChange={(e) => onChange(changeAllDay(dates, e.target.checked, config, resizable))}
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
    </>
  )
}

function toTimeString(date: Date): string {
  const minute = getMinuteOfDay(date)
  return [Math.floor(minute / 60), minute % 60].map((value) => String(value).padStart(2, '0')).join(':')
}
