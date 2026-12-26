import type { IRecurrence, RecurrenceFrequency } from '@arktikum/calendar-core'

import { addMonths, parseDate, startOfDay, toDateString } from '@arktikum/calendar-core'
import { Select } from '@arktikum/components-react'
import { useState } from 'react'

import { useCalendarView, useDateFormatter } from '@/hooks/index.ts'
import {
  formatRecurrence,
  getRecurrencePresets,
  getWeekdayName,
  getWeekdays,
  isSameFrequency,
} from '@/utils/recurrence.ts'

import styles from './EventEditor.module.css'
import { ValueInput } from './ValueInput.tsx'

const FREQUENCIES: readonly { frequency: RecurrenceFrequency; label: string }[] = [
  { frequency: 'daily', label: 'day' },
  { frequency: 'weekly', label: 'week' },
  { frequency: 'monthly', label: 'month' },
  { frequency: 'yearly', label: 'year' },
]

const NEVER = 'never'
const CUSTOM = 'custom'
const DEFAULT_COUNT = 10

export interface RecurrenceFieldProps {
  startDate: Date
  recurrence?: IRecurrence
  onChange: (recurrence: IRecurrence | null) => void
}

export function RecurrenceField({ startDate, recurrence, onChange }: RecurrenceFieldProps) {
  const [isCustomChosen, setIsCustomChosen] = useState(false)

  const presets = getRecurrencePresets(startDate)
  const presetIndex = recurrence ? presets.findIndex((it) => isSameFrequency(it, recurrence, startDate)) : -1
  const isCustom = recurrence !== undefined && (isCustomChosen || presetIndex < 0)

  const handleChange = (value: string) => {
    setIsCustomChosen(value === CUSTOM)
    if (value === NEVER) onChange(null)
    else if (value === CUSTOM) onChange(recurrence ?? { frequency: 'weekly', interval: 1 })
    else onChange({ ...recurrence, weekdays: undefined, weekOfMonth: undefined, ...presets[Number(value)]! })
  }

  return (
    <div className={styles.stack}>
      <Select
        width="fullWidth"
        aria-label="Repeat"
        value={!recurrence ? NEVER : isCustom ? CUSTOM : presetIndex}
        onChange={(e) => handleChange(e.target.value)}
      >
        <option value={NEVER}>Does not repeat</option>
        {presets.map((preset, index) => (
          <option
            key={index}
            value={index}
          >
            {formatRecurrence(preset, startDate)}
          </option>
        ))}
        <option value={CUSTOM}>Custom</option>
      </Select>
      {isCustom && (
        <CustomFrequency
          startDate={startDate}
          recurrence={recurrence}
          onChange={onChange}
        />
      )}
      {recurrence && (
        <RecurrenceEnd
          startDate={startDate}
          recurrence={recurrence}
          onChange={onChange}
        />
      )}
    </div>
  )
}

type RecurrenceEditorProps = Required<RecurrenceFieldProps>

function CustomFrequency({ startDate, recurrence, onChange }: RecurrenceEditorProps) {
  const format = useDateFormatter()
  const { config } = useCalendarView()
  const { frequency, interval, weekOfMonth } = recurrence

  const weekdays = getWeekdays(recurrence, startDate)
  const toggleWeekday = (weekday: number) => {
    const isLast = weekdays.length === 1 && weekdays[0] === weekday
    if (isLast) return
    onChange({
      ...recurrence,
      weekdays: weekdays.includes(weekday) ? weekdays.filter((it) => it !== weekday) : [...weekdays, weekday],
    })
  }

  const monthlyPresets = getRecurrencePresets(startDate).filter((preset) => preset.frequency === 'monthly')

  return (
    <>
      <div className={styles.row}>
        <span className={styles.text}>Every</span>
        <ValueInput
          type="number"
          label="Repeat interval"
          max={99}
          value={String(interval)}
          onChange={(value) => onChange({ ...recurrence, interval: Number(value) })}
        />
        <Select
          aria-label="Repeat unit"
          value={frequency}
          onChange={(e) =>
            onChange({
              ...recurrence,
              frequency: e.target.value as RecurrenceFrequency,
              weekdays: undefined,
              weekOfMonth: undefined,
            })
          }
        >
          {FREQUENCIES.map(({ frequency, label }) => (
            <option
              key={frequency}
              value={frequency}
            >
              {interval === 1 ? label : `${label}s`}
            </option>
          ))}
        </Select>
      </div>
      {frequency === 'weekly' && (
        <div className={styles.weekdays}>
          {Array.from({ length: 7 }, (_, index) => (config.weekStartsOn + index) % 7).map((weekday) => (
            <button
              key={weekday}
              type="button"
              className={styles.weekday}
              aria-label={getWeekdayName(weekday, 'long', format)}
              aria-pressed={weekdays.includes(weekday)}
              onClick={() => toggleWeekday(weekday)}
            >
              {getWeekdayName(weekday, 'narrow', format)}
            </button>
          ))}
        </div>
      )}
      {frequency === 'monthly' && (
        <Select
          width="fullWidth"
          aria-label="Day of the month"
          value={weekOfMonth ?? ''}
          onChange={(e) =>
            onChange({ ...recurrence, weekOfMonth: e.target.value === '' ? undefined : Number(e.target.value) })
          }
        >
          {monthlyPresets.map((preset) => (
            <option
              key={preset.weekOfMonth ?? ''}
              value={preset.weekOfMonth ?? ''}
            >
              {formatRecurrence(preset, startDate)}
            </option>
          ))}
        </Select>
      )}
    </>
  )
}

function RecurrenceEnd({ startDate, recurrence, onChange }: RecurrenceEditorProps) {
  const { until, count } = recurrence
  const type = until ? 'until' : count === undefined ? NEVER : 'count'

  const handleTypeChange = (value: string) =>
    onChange({
      ...recurrence,
      until: value === 'until' ? startOfDay(addMonths(startDate, 1)) : undefined,
      count: value === 'count' ? DEFAULT_COUNT : undefined,
    })

  return (
    <div className={styles.row}>
      <span className={styles.text}>Ends</span>
      <Select
        width={until || count !== undefined ? 'fitContent' : 'default'}
        aria-label="End of the recurrence"
        value={type}
        onChange={(e) => handleTypeChange(e.target.value)}
      >
        <option value={NEVER}>Never</option>
        <option value="until">On date</option>
        <option value="count">After</option>
      </Select>
      {until && (
        <ValueInput
          type="date"
          label="Last day"
          value={toDateString(until)}
          onChange={(day) => onChange({ ...recurrence, until: parseDate(day) })}
        />
      )}
      {count !== undefined && (
        <>
          <ValueInput
            type="number"
            label="Number of times"
            max={999}
            value={String(count)}
            onChange={(value) => onChange({ ...recurrence, count: Number(value) })}
          />
          <span className={styles.text}>{count === 1 ? 'time' : 'times'}</span>
        </>
      )}
    </div>
  )
}
