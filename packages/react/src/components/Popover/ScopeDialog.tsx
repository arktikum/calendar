import type { RecurrenceScope } from '@arktikum/calendar-core'

import { Button } from '@arktikum/components-react'
import { useId, useLayoutEffect, useRef } from 'react'

import type { ScopeQuestion } from '@/hooks/useScopeQuestion.ts'

import { useReturnFocus } from '@/hooks/index.ts'

import styles from './ScopeDialog.module.css'

const LABELS: Record<RecurrenceScope, string> = {
  this: 'This event',
  following: 'This and following events',
  all: 'All events',
}

export function ScopeDialog({ title, scopes, onAnswer }: ScopeQuestion) {
  const titleId = useId()
  const ref = useRef<HTMLDivElement>(null)
  useReturnFocus(ref)
  useLayoutEffect(() => ref.current?.querySelector('button')?.focus({ preventScroll: true }), [])

  return (
    <div
      ref={ref}
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onAnswer(null)
      }}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div
          id={titleId}
          className={styles.title}
        >
          {title}
        </div>
        {scopes.map((scope) => (
          <Button
            key={scope}
            className={styles.option}
            onClick={() => onAnswer(scope)}
          >
            {LABELS[scope]}
          </Button>
        ))}
        <Button
          className={styles.cancel}
          onClick={() => onAnswer(null)}
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}
