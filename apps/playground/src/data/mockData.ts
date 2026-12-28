import type { IEventCategory, IEventDates, IEventInput } from '@arktikum/calendar-core'

import { addDays, setMinuteOfDay, startOfWeek } from '@arktikum/calendar-core'

export const MOCK_CATEGORIES: IEventCategory[] = [
  { id: 'work', title: 'Work', color: '#3b82f6' },
  { id: 'focus', title: 'Focus time', color: '#8b5cf6' },
  { id: 'personal', title: 'Personal', color: '#10b981' },
  { id: 'travel', title: 'Travel', color: '#f59e0b' },
  { id: 'birthdays', title: 'Birthdays', color: '#ec4899' },
  { id: 'done', title: 'Done', color: '#8b8b8b', style: 'muted' },
]

/** Events around the current week, so there is always something to look at */
export function generateMockEvents(): IEventInput[] {
  const monday = startOfWeek(new Date(), 1)

  /** Hours can be fractional: 9.5 is 9:30 */
  const timed = (day: number, from: number, to: number): IEventDates => ({
    startDate: setMinuteOfDay(addDays(monday, day), from * 60),
    endDate: setMinuteOfDay(addDays(monday, day), to * 60),
    allDay: false,
  })

  const allDay = (day: number, dayCount = 1): IEventDates => ({
    startDate: addDays(monday, day),
    endDate: addDays(monday, day + dayCount),
    allDay: true,
  })

  return [
    {
      name: 'Daily standup',
      categoryId: 'work',
      location: 'Meeting room 2',
      ...timed(-28, 9.5, 9.75),
      recurrence: { frequency: 'weekly', interval: 1, weekdays: [1, 2, 3, 4, 5] },
    },
    {
      name: 'Sprint planning',
      categoryId: 'work',
      description: 'Review the backlog, agree on the goal and split large tasks.',
      ...timed(-14, 10, 11.5),
      recurrence: { frequency: 'weekly', interval: 2 },
    },
    {
      name: 'Deep work',
      categoryId: 'focus',
      ...timed(-27, 13, 16),
      recurrence: { frequency: 'weekly', interval: 1, weekdays: [2, 4] },
    },
    {
      name: 'Yoga',
      categoryId: 'personal',
      location: 'City gym',
      ...timed(-26, 18.5, 19.5),
      recurrence: { frequency: 'weekly', interval: 1 },
    },
    {
      name: 'Pay the rent',
      categoryId: 'personal',
      ...allDay(-35),
      recurrence: { frequency: 'monthly', interval: 1 },
    },
    {
      name: "Anna's birthday",
      categoryId: 'birthdays',
      ...allDay(3),
      recurrence: { frequency: 'yearly', interval: 1 },
    },
    { name: 'Design review', categoryId: 'done', location: 'https://meet.example.com/design', ...timed(1, 11, 12) },
    { name: 'Lunch with Sam', categoryId: 'done', location: 'Noodle bar', ...timed(1, 12.5, 13.5) },
    { name: '1:1 with Kate', categoryId: 'work', ...timed(2, 11, 11.5) },
    { name: 'Customer interview', categoryId: 'work', ...timed(2, 14, 15) },
    { name: 'Budget sync', categoryId: 'work', ...timed(2, 14.5, 15.5) },
    { name: 'Portfolio review', categoryId: 'done', ...timed(2, 14.75, 16) },
    { name: 'Dentist', categoryId: 'personal', location: '12 Oak Street', ...timed(3, 8.5, 9.25) },
    { name: 'Release 2.4', categoryId: 'work', ...timed(4, 15, 16) },
    { name: 'Team dinner', categoryId: 'personal', location: 'Trattoria Roma', ...timed(4, 19, 21.5) },
    { name: 'Late night deploy', categoryId: 'work', ...timed(4, 23, 25) },
    { name: 'Farmers market', categoryId: 'personal', ...timed(5, 10, 11.5) },
    { name: 'Hiking weekend', categoryId: 'done', location: 'Blue Ridge', ...allDay(5, 2) },
    { name: 'Product conference', categoryId: 'travel', location: 'Berlin', ...allDay(8, 3) },
    { name: 'Flight to Berlin', categoryId: 'travel', ...timed(7, 17.25, 20) },
    { name: 'Workshop: accessibility', categoryId: 'work', ...timed(8, 10, 12.5) },
    { name: 'Quarterly review', categoryId: 'work', ...timed(14, 15, 16.5) },
    { name: 'Family visit', categoryId: 'personal', ...allDay(18, 4) },
    { name: 'Public holiday', ...allDay(-3), readOnly: true },
    { name: 'Theatre', categoryId: 'personal', location: 'Old Town Theatre', ...timed(-2, 19, 22) },
  ]
}
