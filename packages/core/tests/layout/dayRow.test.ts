import { occurrence } from '@tests/helpers/events.ts'
import assert from 'node:assert/strict'
import { describe, test } from 'vitest'

import type { IDayRowSegment } from '@/types/index.ts'

import { layoutDayRow, limitDayRow } from '@/layout/dayRow.ts'
import { addDays, parseDate } from '@/utils/date.ts'

const MONDAY = parseDate('2026-01-05')
const WEEK = Array.from({ length: 7 }, (_, index) => addDays(MONDAY, index))
const WORKDAYS = WEEK.slice(0, 5)

const byId = (segments: readonly IDayRowSegment[]) =>
  new Map(segments.map(({ occurrence, ...segment }) => [occurrence.id, segment]))

describe('layoutDayRow', () => {
  test('should cut an event at the edges of the row', () => {
    const segments = byId(
      layoutDayRow(
        [occurrence('before', '2026-01-02', '2026-01-07'), occurrence('after', '2026-01-10', '2026-01-14')],
        WEEK
      )
    )

    assert.deepEqual(segments.get('before'), { startIndex: 0, span: 2, lane: 0, isStart: false, isEnd: true })
    assert.deepEqual(segments.get('after'), { startIndex: 5, span: 2, lane: 0, isStart: true, isEnd: false })
  })

  test('should put events of the same day in different lanes, longer ones first', () => {
    const segments = byId(
      layoutDayRow(
        [
          occurrence('call', '2026-01-05T09:00'),
          occurrence('holiday', '2026-01-05'),
          occurrence('trip', '2026-01-05', '2026-01-08'),
        ],
        WEEK
      )
    )

    assert.equal(segments.get('trip')?.lane, 0)
    assert.equal(segments.get('holiday')?.lane, 1)
    assert.equal(segments.get('call')?.lane, 2)
  })

  test('should reuse a lane when it becomes free', () => {
    const segments = byId(
      layoutDayRow(
        [
          occurrence('a', '2026-01-05', '2026-01-07'),
          occurrence('b', '2026-01-06', '2026-01-10'),
          occurrence('c', '2026-01-08'),
        ],
        WEEK
      )
    )

    assert.equal(segments.get('b')?.lane, 1)
    assert.equal(segments.get('c')?.lane, 0)
  })

  test('should keep the pinned event on the top', () => {
    const occurrences = [occurrence('trip', '2026-01-05', '2026-01-08'), occurrence('call', '2026-01-06T09:00')]
    const segments = byId(layoutDayRow(occurrences, WEEK, 'call'))

    assert.equal(segments.get('call')?.lane, 0)
    assert.equal(segments.get('trip')?.lane, 1)
  })

  test('should show a short event only on the day when it starts', () => {
    const party = occurrence('party', '2026-01-05T20:00', '2026-01-06T02:00')
    const fromSunday = occurrence('from-sunday', '2026-01-04T20:00', '2026-01-05T02:00')
    const segments = byId(layoutDayRow([party, fromSunday], WEEK))

    assert.deepEqual(segments.get('party'), { startIndex: 0, span: 1, lane: 0, isStart: true, isEnd: true })
    assert.equal(segments.has('from-sunday'), false)
  })

  test('should not take a day when a long event ends at its midnight', () => {
    const segments = byId(layoutDayRow([occurrence('trip', '2026-01-05T20:00', '2026-01-08T00:00')], WEEK))

    assert.equal(segments.get('trip')?.span, 3)
    assert.equal(segments.get('trip')?.isEnd, true)
  })

  test('should skip days that are missing in the row', () => {
    const segments = byId(
      layoutDayRow(
        [
          occurrence('weekend', '2026-01-10', '2026-01-12'),
          occurrence('from-friday', '2026-01-09', '2026-01-12'),
          occurrence('from-saturday', '2026-01-03', '2026-01-06'),
        ],
        WORKDAYS
      )
    )

    assert.equal(segments.has('weekend'), false)
    assert.deepEqual(segments.get('from-friday'), { startIndex: 4, span: 1, lane: 0, isStart: true, isEnd: false })
    assert.deepEqual(segments.get('from-saturday'), { startIndex: 0, span: 1, lane: 0, isStart: false, isEnd: true })
  })
})

describe('limitDayRow', () => {
  const row = layoutDayRow(
    [
      occurrence('trip', '2026-01-05', '2026-01-07'),
      occurrence('a', '2026-01-05'),
      occurrence('b', '2026-01-05T09:00'),
      occurrence('c', '2026-01-06'),
    ],
    WEEK
  )

  const visibleIds = (maxLanes: number) =>
    limitDayRow(row, WEEK.length, maxLanes).segments.map(({ occurrence }) => occurrence.id)

  test('should show everything when there is enough space', () => {
    assert.deepEqual(visibleIds(3), ['trip', 'a', 'b', 'c'])
    assert.deepEqual(limitDayRow(row, WEEK.length, 3).hiddenCounts, [0, 0, 0, 0, 0, 0, 0])
  })

  test('should leave the last lane for the number of hidden events', () => {
    assert.deepEqual(visibleIds(2), ['trip', 'c'])
    assert.deepEqual(limitDayRow(row, WEEK.length, 2).hiddenCounts, [2, 0, 0, 0, 0, 0, 0])
  })

  test('should hide an event on all of its days', () => {
    assert.deepEqual(visibleIds(1), [])
    assert.deepEqual(limitDayRow(row, WEEK.length, 1).hiddenCounts, [3, 2, 0, 0, 0, 0, 0])
  })
})
