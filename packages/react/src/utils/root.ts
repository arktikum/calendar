export const ROOT_CLASS_NAME = 'evc-calendar'

export function findCalendarRoot(element: Element): HTMLElement | null {
  return element.closest<HTMLElement>(`.${ROOT_CLASS_NAME}`)
}

export function isTextField(target: EventTarget): boolean {
  const element = target as HTMLElement
  return element.matches('input:not([type="checkbox"]), textarea, select') || element.isContentEditable
}
