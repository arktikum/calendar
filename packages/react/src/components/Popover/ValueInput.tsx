import { useEffect, useState } from 'react'

import { cx } from '@/utils/classNames.ts'

import styles from './EventEditor.module.css'

export interface ValueInputProps {
  type: 'date' | 'number' | 'time'
  label: string
  value: string
  /** The biggest number. The smallest one is always 1 */
  max?: number
  onChange: (value: string) => void
}

/**
 * Doesn't get in the way while the user is typing: incomplete values are neither reported nor corrected
 */
export function ValueInput({ type, label, value, max, onChange }: ValueInputProps) {
  const [text, setText] = useState(value)

  useEffect(() => setText(value), [value])

  return (
    <input
      type={type}
      className={cx(styles.input, styles[type])}
      aria-label={label}
      min={type === 'number' ? 1 : undefined}
      max={max}
      value={text}
      onChange={({ target }) => {
        setText(target.value)
        if (target.validity.valid && isComplete(type, target.value)) onChange(target.value)
      }}
      onBlur={() => setText(value)}
    />
  )
}

function isComplete(type: ValueInputProps['type'], value: string): boolean {
  // While the user is typing 2026, the year is 0002, 0020 and 0202
  return type === 'date' ? /^[1-9]\d{3}-/.test(value) : value !== ''
}
