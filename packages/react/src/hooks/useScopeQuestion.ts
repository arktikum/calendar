import type { RecurrenceScope } from '@arktikum/calendar-core'

import { useCallback, useState } from 'react'

export interface ScopeQuestion {
  title: string
  scopes: readonly RecurrenceScope[]
  /** The answer is null when the user changes their mind */
  onAnswer: (scope: RecurrenceScope | null) => void
}

export interface UseScopeQuestionResult {
  scopeQuestion: ScopeQuestion | null
  askScope: (question: ScopeQuestion) => void
}

/**
 * Asks the user which occurrences of a recurring event to change.
 */
export function useScopeQuestion(): UseScopeQuestionResult {
  const [scopeQuestion, setScopeQuestion] = useState<ScopeQuestion | null>(null)

  const askScope = useCallback(({ onAnswer, ...question }: ScopeQuestion) => {
    setScopeQuestion({
      ...question,
      onAnswer: (scope) => {
        setScopeQuestion(null)
        onAnswer(scope)
      },
    })
  }, [])

  return { scopeQuestion, askScope }
}
