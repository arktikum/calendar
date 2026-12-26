import { occurrence } from '@tests/helpers/events.ts'
import assert from 'node:assert/strict'
import { describe, test } from 'vitest'

import type { IEventOccurrence } from '@/types/index.ts'

import { layoutTimeGrid } from '@/layout/timeGrid.ts'
import { MINUTES_PER_DAY, parseDate } from '@/utils/date.ts'

const layout = (...occurrences: IEventOccurrence[]) => {
  const segments = layoutTimeGrid(occurrences, parseDate('2026-01-05'))
  return new Map(segments.map(({ occurrence, ...segment }) => [occurrence.id, segment]))
}

const at = (id: string, start: string, end: string) => occurrence(id, `2026-01-05T${start}`, `2026-01-05T${end}`)

describe('layoutTimeGrid', () => {
  test('should give the whole width to a single event', () => {
    assert.deepEqual(layout(at('a', '09:00', '10:30')).get('a'), {
      startMinute: 540,
      endMinute: 630,
      column: 0,
      columnSpan: 1,
      columnCount: 1,
      isStart: true,
      isEnd: true,
    })
  })

  test('should place overlapping events side by side', () => {
    const segments = layout(at('a', '09:00', '11:00'), at('b', '10:00', '12:00'), at('c', '12:00', '13:00'))

    assert.deepEqual([segments.get('a')?.column, segments.get('b')?.column], [0, 1])
    assert.equal(segments.get('a')?.columnCount, 2)
    assert.equal(segments.get('c')?.columnCount, 1)
  })

  test('should reuse a column when it becomes free', () => {
    const segments = layout(at('a', '09:00', '10:00'), at('b', '09:30', '12:00'), at('c', '10:00', '11:00'))

    assert.equal(segments.get('c')?.column, 0)
    assert.equal(segments.get('c')?.columnCount, 2)
  })

  test('should stretch an event over the free columns', () => {
    const segments = layout(
      at('long', '09:00', '13:00'),
      at('b', '09:00', '10:00'),
      at('c', '09:00', '10:00'),
      at('wide', '11:00', '12:00')
    )

    assert.equal(segments.get('wide')?.column, 1)
    assert.equal(segments.get('wide')?.columnSpan, 2)
    assert.equal(segments.get('b')?.columnSpan, 1)
  })

  test('should split an overnight event between days', () => {
    const late = layout(occurrence('late', '2026-01-05T22:00', '2026-01-06T02:00')).get('late')
    const early = layout(occurrence('early', '2026-01-04T22:00', '2026-01-05T02:00')).get('early')

    assert.deepEqual([late?.startMinute, late?.endMinute], [22 * 60, MINUTES_PER_DAY])
    assert.deepEqual([late?.isStart, late?.isEnd], [true, false])
    assert.deepEqual([early?.startMinute, early?.endMinute], [0, 2 * 60])
    assert.deepEqual([early?.isStart, early?.isEnd], [false, true])
  })

  test('should give short events some height and keep them inside the day', () => {
    const segments = layout(at('reminder', '09:00', '09:00'), at('late', '23:59', '23:59'))

    assert.deepEqual([segments.get('reminder')?.startMinute, segments.get('reminder')?.endMinute], [540, 555])
    assert.equal(segments.get('late')?.endMinute, MINUTES_PER_DAY)
  })

  test('should skip events of other days', () => {
    assert.equal(layout(occurrence('tomorrow', '2026-01-06T09:00')).size, 0)
  })
})
