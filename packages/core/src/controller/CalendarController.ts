/**
 * CalendarController - Facade coordinating the headless calendar.
 *
 * The controller owns events and categories, knows which days are visible and
 * exposes a small, framework-agnostic API for building custom UIs.
 */

import type {
  CalendarView,
  CategoryId,
  DateInput,
  EventId,
  ICalendarConfig,
  ICalendarEvent,
  ICalendarEventMap,
  ICalendarOptions,
  IEventCategory,
  IEventCategoryUpdate,
  IEventDraft,
  IEventInput,
  IEventOccurrence,
  IEventUpdate,
  ITimeRange,
  OccurrenceId,
  RecurrenceScope,
  Unsubscribe,
} from '@/types/index.ts'

import { compareOccurrences, getEventOccurrences } from '@/calculations/occurrences.ts'
import { detachOccurrences, excludeOccurrences, toSeriesUpdate } from '@/calculations/series.ts'
import { getViewDays, shiftDate } from '@/calculations/viewDays.ts'
import { applyUpdates } from '@/core/calendarEvent.ts'
import { CategoryStore } from '@/core/CategoryStore.ts'
import { EventStore } from '@/core/EventStore.ts'
import { EventEmitter } from '@/events/EventEmitter.ts'
import { DEFAULT_CALENDAR_CONFIG } from '@/types/index.ts'
import { addDays, addMinutes, isDateWithoutTime, parseDate, setMinuteOfDay, startOfDay } from '@/utils/date.ts'
import { invariant } from '@/utils/invariant.ts'

export class CalendarController {
  private readonly events = new EventEmitter<ICalendarEventMap>()
  private readonly eventStore = new EventStore()
  private readonly categoryStore: CategoryStore

  private _config: ICalendarConfig
  private _view: CalendarView
  private _date: Date
  private _visibleDays: readonly Date[]
  private _visibleOccurrences: readonly IEventOccurrence[] | null = null

  private _selectedOccurrenceId: OccurrenceId | null = null
  private _draft: IEventDraft | null = null

  constructor(options: Partial<ICalendarOptions> = {}) {
    const {
      date = new Date(),
      view = 'month',
      events = [],
      categories = [],
      hiddenCategoryIds = [],
      ...config
    } = options

    this._config = { ...DEFAULT_CALENDAR_CONFIG, ...config }
    this._view = view
    this._date = startOfDay(parseDate(date))
    this._visibleDays = getViewDays(this._view, this._date, this._config)

    this.categoryStore = new CategoryStore(categories, hiddenCategoryIds)
    for (const event of events) {
      this.eventStore.add(event)
    }
  }

  get config(): ICalendarConfig {
    return this._config
  }

  get view(): CalendarView {
    return this._view
  }

  /** The day that the view is built around */
  get date(): Date {
    return this._date
  }

  get visibleDays(): readonly Date[] {
    return this._visibleDays
  }

  get visibleRange(): ITimeRange {
    const firstDay = this._visibleDays[0] ?? this._date
    const lastDay = this._visibleDays.at(-1) ?? this._date
    return { startDate: firstDay, endDate: addDays(lastDay, 1) }
  }

  get visibleOccurrences(): readonly IEventOccurrence[] {
    this._visibleOccurrences ??= this.getOccurrences(this.visibleRange)
    return this._visibleOccurrences
  }

  get eventCount(): number {
    return this.eventStore.size
  }

  get selectedOccurrence(): IEventOccurrence | undefined {
    return this.visibleOccurrences.find(({ id }) => id === this._selectedOccurrenceId)
  }

  /** The event that is being created or edited */
  get draft(): IEventDraft | null {
    return this._draft
  }

  setConfig(updates: Partial<ICalendarConfig>): void {
    this._config = { ...this._config, ...updates }
    this._visibleDays = getViewDays(this._view, this._date, this._config)
    this.emitChange('config:changed', { config: this._config })
  }

  setView(view: CalendarView): void {
    this.navigate(view, this._date)
  }

  goToDate(date: DateInput, view = this._view): void {
    this.navigate(view, parseDate(date))
  }

  goToToday(): void {
    this.navigate(this._view, new Date())
  }

  goToNext(): void {
    this.navigate(this._view, shiftDate(this._view, this._date, 1, this._config))
  }

  goToPrevious(): void {
    this.navigate(this._view, shiftDate(this._view, this._date, -1, this._config))
  }

  getCategories(): readonly IEventCategory[] {
    return this.categoryStore.getAll()
  }

  getCategory(categoryId: CategoryId): IEventCategory | undefined {
    return this.categoryStore.get(categoryId)
  }

  addCategory(category: IEventCategory): void {
    if (this.categoryStore.add(category)) {
      this.emitChange('categories:changed', {})
    }
  }

  updateCategory(categoryId: CategoryId, updates: IEventCategoryUpdate): IEventCategory | undefined {
    const category = this.categoryStore.update(categoryId, updates)
    if (category) {
      this.emitChange('categories:changed', {})
    }
    return category
  }

  /** The events of the category stay in the calendar */
  removeCategory(categoryId: CategoryId): void {
    if (this.categoryStore.remove(categoryId)) {
      this.emitChange('categories:changed', {})
    }
  }

  isCategoryHidden(categoryId: CategoryId): boolean {
    return this.categoryStore.isHidden(categoryId)
  }

  setCategoryHidden(categoryId: CategoryId, hidden: boolean): void {
    if (this.categoryStore.setHidden(categoryId, hidden)) {
      this.emitChange('categories:changed', {})
    }
  }

  getEvents(): readonly ICalendarEvent[] {
    return this.eventStore.getAll()
  }

  getEvent(eventId: EventId): ICalendarEvent | undefined {
    return this.eventStore.get(eventId)
  }

  /** False when users can only look at the event */
  isEditable(event: ICalendarEvent): boolean {
    return this._config.editable && !event.readOnly
  }

  /** False when users can't change the length of the event */
  isResizable(event: ICalendarEvent): boolean {
    return this.isEditable(event) && event.resizable
  }

  /** Occurrences of all events in the visible categories. All-day events come first */
  getOccurrences(range: ITimeRange): readonly IEventOccurrence[] {
    return this.eventStore
      .getAll()
      .filter(({ categoryId }) => categoryId === undefined || !this.isCategoryHidden(categoryId))
      .flatMap((event) => getEventOccurrences(event, range))
      .sort(compareOccurrences)
  }

  /** Replaces all events, e.g. after loading them from a storage */
  hydrate(inputs: readonly IEventInput[]): void {
    this.eventStore.clear()
    const events = inputs.map((input) => this.eventStore.add(input))
    this.emitChange('events:hydrated', { events })
  }

  addEvent(input: IEventInput): ICalendarEvent {
    return this.addEvents([input])[0]!
  }

  addEvents(inputs: readonly IEventInput[]): readonly ICalendarEvent[] {
    const events = inputs.map((input) => this.eventStore.add(input))
    if (events.length > 0) {
      this.emitChange('events:added', { events })
    }
    return events
  }

  updateEvent(eventId: EventId, updates: IEventUpdate): ICalendarEvent | undefined {
    const previous = this.eventStore.get(eventId)
    const current = this.eventStore.update(eventId, updates)
    if (previous && current) {
      this.emitChange('events:updated', { eventId, change: { previous, current } })
    }
    return current
  }

  removeEvent(eventId: EventId): boolean {
    return this.removeEvents([eventId]).length > 0
  }

  removeEvents(eventIds: readonly EventId[]): readonly EventId[] {
    const events = eventIds.flatMap((eventId) => this.eventStore.remove(eventId) ?? [])
    const removedIds = events.map(({ id }) => id)
    if (events.length > 0) {
      this.emitChange('events:removed', { eventIds: removedIds, events })
    }
    return removedIds
  }

  /**
   * Changes an event at one of its dates. When only a part of a recurring event is changed,
   * a new event is created for it. Returns the event with the changes.
   */
  updateOccurrence(
    occurrence: IEventOccurrence,
    updates: IEventUpdate,
    scope: RecurrenceScope = 'this'
  ): ICalendarEvent | undefined {
    const event = this.eventStore.get(occurrence.event.id)
    if (!event?.recurrence) {
      return this.updateEvent(occurrence.event.id, updates)
    }

    const current = { ...occurrence, event }
    const rest = scope === 'all' ? undefined : excludeOccurrences(current, event.recurrence, scope)
    if (scope === 'all' || !rest) {
      return this.updateEvent(event.id, toSeriesUpdate(current, updates))
    }

    const detached = this.eventStore.create(detachOccurrences(current, event.recurrence, scope))
    this.updateEvent(event.id, { recurrence: rest })
    const added = this.eventStore.add(applyUpdates(detached, updates))
    this.emitChange('events:added', { events: [added], splitFrom: event.id })
    return added
  }

  removeOccurrence(occurrence: IEventOccurrence, scope: RecurrenceScope = 'this'): boolean {
    const event = this.eventStore.get(occurrence.event.id)
    if (!event) return false

    const rest =
      event.recurrence && scope !== 'all'
        ? excludeOccurrences({ ...occurrence, event }, event.recurrence, scope)
        : undefined
    return rest ? this.updateEvent(event.id, { recurrence: rest }) !== undefined : this.removeEvent(event.id)
  }

  selectOccurrence(occurrenceId: OccurrenceId): void {
    this.setSelection(occurrenceId)
  }

  clearSelection(): void {
    this.setSelection(null)
  }

  /** Starts creating an event: in an hour or all day on the current day, unless the date is set */
  startDraft(input: Partial<IEventInput> = {}): void {
    const isAllDayByDefault =
      input.startDate === undefined ? this._config.defaultAllDay : isDateWithoutTime(input.startDate)
    const allDay = input.allDay ?? isAllDayByDefault
    const inAnHour = setMinuteOfDay(this._date, (new Date().getHours() + 1) * 60)
    const startDate = input.startDate ?? (allDay ? this._date : inAnHour)
    const defaultEndDate = allDay ? undefined : addMinutes(parseDate(startDate), this._config.defaultDuration)
    const defaultCategory = this.getCategories().find(({ id }) => !this.isCategoryHidden(id))

    const event = this.eventStore.create({
      ...input,
      name: input.name ?? '',
      startDate,
      endDate: input.endDate ?? defaultEndDate,
      allDay,
      categoryId: input.categoryId === undefined ? defaultCategory?.id : input.categoryId,
    })
    this.setDraft({ event, occurrence: null, changes: {} })
  }

  startEditing(occurrence: IEventOccurrence): void {
    const { event, startDate, endDate, allDay } = occurrence
    this.setDraft({ event: { ...event, startDate, endDate, allDay }, occurrence, changes: {} })
  }

  updateDraft(updates: IEventUpdate): void {
    if (!this._draft) return

    const event = applyUpdates(this._draft.event, updates)
    const changes = { ...this._draft.changes, ...updates }
    // The recurrence moves together with the dates
    const recurrence = changes.recurrence && event.recurrence
    this.setDraft({ ...this._draft, event, changes: recurrence ? { ...changes, recurrence } : changes })
  }

  /**
   * The scope matters only when the draft changes a recurring event.
   * Pass the draft when another one could be started while the user was choosing the scope.
   */
  saveDraft(scope?: RecurrenceScope, draft = this._draft): ICalendarEvent | undefined {
    if (!draft) return undefined

    const { occurrence, changes } = draft
    const event = { ...draft.event, name: draft.event.name.trim() }
    // Fails before the draft is discarded, so the user doesn't lose it
    const id = occurrence ? event.id : this.createEventId(event)
    if (this._draft === draft) this.discardDraft()
    if (!occurrence) return this.addEvent({ ...event, id })

    const updates = changes.name === undefined ? changes : { ...changes, name: event.name }
    const hasChanges = Object.keys(changes).length > 0
    return hasChanges ? this.updateOccurrence(occurrence, updates, scope) : this.getEvent(id)
  }

  discardDraft(): void {
    this.setDraft(null)
  }

  clear(): void {
    this.hydrate([])
    this.discardDraft()
  }

  on<K extends keyof ICalendarEventMap>(event: K, handler: (payload: ICalendarEventMap[K]) => void): Unsubscribe {
    return this.events.on(event, handler)
  }

  once<K extends keyof ICalendarEventMap>(event: K, handler: (payload: ICalendarEventMap[K]) => void): Unsubscribe {
    return this.events.once(event, handler)
  }

  off<K extends keyof ICalendarEventMap>(event: K, handler: (payload: ICalendarEventMap[K]) => void): void {
    this.events.off(event, handler)
  }

  private createEventId(event: ICalendarEvent): EventId {
    const id = this._config.createEventId?.(event) ?? event.id
    invariant(!this.eventStore.get(id), `Event with id "${id}" already exists`)
    return id
  }

  private navigate(view: CalendarView, date: Date): void {
    this._view = view
    this._date = startOfDay(date)
    this._visibleDays = getViewDays(this._view, this._date, this._config)
    this.emitChange('view:changed', { view, date: this._date })
    this.clearSelection()
  }

  /** For all changes that affect the visible occurrences */
  private emitChange<K extends keyof ICalendarEventMap>(event: K, payload: ICalendarEventMap[K]): void {
    this._visibleOccurrences = null
    this.events.emit(event, payload)

    // Otherwise a removed event would become selected again after undo
    if (this._selectedOccurrenceId !== null && !this.selectedOccurrence) {
      this.clearSelection()
    }

    const editedEvent = this._draft?.occurrence?.event
    if (editedEvent && !this.eventStore.get(editedEvent.id)) {
      this.discardDraft()
    }
  }

  private setSelection(occurrenceId: OccurrenceId | null): void {
    if (this._selectedOccurrenceId === occurrenceId) return

    this._selectedOccurrenceId = occurrenceId
    this.events.emit('selection:changed', {})
  }

  private setDraft(draft: IEventDraft | null): void {
    if (this._draft === draft) return

    this._draft = draft
    this.events.emit('draft:changed', {})
  }
}
