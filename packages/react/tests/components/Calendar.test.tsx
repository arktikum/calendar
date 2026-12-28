import type { CalendarView, CategoryStyle, IEventInput } from '@arktikum/calendar-core'
import type { ReactNode } from 'react'

import { createCalendar } from '@arktikum/calendar-core'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, test } from 'vitest'

import type { CalendarProps } from '@/components/index.ts'

import { Calendar, DatesField } from '@/components/index.ts'

const EVENTS: IEventInput[] = [
  {
    id: 'review',
    name: 'Design review',
    categoryId: 'work',
    startDate: '2026-01-06T10:00',
    endDate: '2026-01-06T11:00',
  },
  { id: 'trip', name: 'Trip', startDate: '2026-01-07', endDate: '2026-01-09' },
  { id: 'later', name: 'Next year', startDate: '2027-01-06T10:00' },
]

function render(view: CalendarView, props: Partial<CalendarProps> = {}, children: ReactNode = <Calendar.View />) {
  const controller = createCalendar({
    view,
    date: '2026-01-06',
    locale: 'en-US',
    events: EVENTS,
    categories: [{ id: 'work', title: 'Work', color: '#3b82f6' }],
  })

  return renderToStaticMarkup(
    <Calendar
      controller={controller}
      {...props}
    >
      {children}
    </Calendar>
  )
}

describe('Calendar', () => {
  test.each(['day', 'week', 'month', 'agenda'] as const)('should show the events of the %s', (view) => {
    const html = render(view)

    assert.ok(html.includes('Design review'))
    assert.ok(html.includes('--event-color:#3b82f6'))
    assert.ok(!html.includes('Next year'))
    assert.equal(html.includes('Trip'), view !== 'day')
  })

  test.each(['day', 'week', 'month', 'agenda'] as const)('should mute events of a muted category in the %s', (view) => {
    const isMuted = (style?: CategoryStyle) =>
      /class="[^"]*muted/.test(
        renderToStaticMarkup(
          <Calendar
            controller={createCalendar({
              view,
              date: '2026-01-06',
              events: EVENTS,
              categories: [{ id: 'work', title: 'Work', color: '#3b82f6', style }],
            })}
          >
            <Calendar.View />
          </Calendar>
        )
      )

    assert.equal(isMuted('muted'), true)
    assert.equal(isMuted('colored'), false)
    assert.equal(isMuted(), false)
  })

  test.each([
    ['week', '2026-01-06T10:00'],
    ['month', '2026-01-06'],
  ] as const)('should show resize handles only on resizable events in the %s', (view, startDate) => {
    const hasHandles = (resizable?: boolean) =>
      /class="[^"]*handle/.test(
        renderToStaticMarkup(
          <Calendar
            controller={createCalendar({
              view,
              date: '2026-01-06',
              events: [{ name: 'Release', startDate, resizable }],
            })}
          >
            <Calendar.View />
          </Calendar>
        )
      )

    assert.equal(hasHandles(), true)
    assert.equal(hasHandles(false), false)
  })

  test('should tell when there are no events in the agenda', () => {
    const controller = createCalendar({ view: 'agenda', date: '2026-01-06' })
    const html = renderToStaticMarkup(
      <Calendar controller={controller}>
        <Calendar.View />
      </Calendar>
    )

    assert.ok(html.includes('No events'))
  })

  test('should show the categories and the current dates', () => {
    const html = render(
      'month',
      {},
      <>
        <Calendar.Toolbar />
        <Calendar.Sidebar />
      </>
    )

    assert.ok(html.includes('January 2026</h2>'))
    assert.ok(html.includes('Work</span>'))
    assert.ok(html.includes('Collapse'))
  })

  test('should start with a collapsed sidebar', () => {
    const html = render('month', { defaultSidebarCollapsed: true }, <Calendar.Sidebar />)
    assert.ok(!html.includes('Work'))
  })

  test('should show the date fields outside of the default editor', () => {
    const dates = { startDate: new Date('2026-01-06T10:00'), endDate: new Date('2026-01-06T11:30'), allDay: false }
    const fields = (resizable?: boolean) =>
      render(
        'week',
        {},
        <DatesField
          dates={dates}
          resizable={resizable}
          onChange={() => {}}
        />
      )

    assert.ok(fields().includes('value="10:00"'))
    assert.ok(fields().includes('value="11:30"'))
    assert.ok(!fields(false).includes('value="11:30"'))
  })

  test('should replace the components', () => {
    const html = render('week', {
      components: { EventContent: ({ occurrence }) => <b>{occurrence.event.name.toUpperCase()}</b> },
    })

    assert.ok(html.includes('<b>DESIGN REVIEW</b>'))
    assert.ok(!html.includes('Design review'))
  })
})
