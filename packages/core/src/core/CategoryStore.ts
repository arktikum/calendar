import type { CategoryId, IEventCategory, IEventCategoryUpdate } from '@/types/index.ts'

export class CategoryStore {
  private readonly categories: Map<CategoryId, IEventCategory>
  private readonly hiddenIds: Set<CategoryId>

  constructor(categories: readonly IEventCategory[], hiddenIds: readonly CategoryId[]) {
    this.categories = new Map(categories.map((category) => [category.id, category]))
    this.hiddenIds = new Set(hiddenIds)
  }

  get(id: CategoryId): IEventCategory | undefined {
    return this.categories.get(id)
  }

  getAll(): readonly IEventCategory[] {
    return [...this.categories.values()]
  }

  add(category: IEventCategory): boolean {
    if (this.categories.has(category.id)) return false

    this.categories.set(category.id, category)
    return true
  }

  update(id: CategoryId, updates: IEventCategoryUpdate): IEventCategory | undefined {
    const category = this.categories.get(id)
    if (!category) return undefined

    const updated: IEventCategory = {
      id,
      title: updates.title ?? category.title,
      color: updates.color ?? category.color,
      style: updates.style ?? category.style,
    }
    this.categories.set(id, updated)
    return updated
  }

  remove(id: CategoryId): boolean {
    this.hiddenIds.delete(id)
    return this.categories.delete(id)
  }

  isHidden(id: CategoryId): boolean {
    return this.hiddenIds.has(id)
  }

  setHidden(id: CategoryId, hidden: boolean): boolean {
    if (!this.categories.has(id) || this.isHidden(id) === hidden) return false

    if (hidden) {
      this.hiddenIds.add(id)
    } else {
      this.hiddenIds.delete(id)
    }
    return true
  }
}
