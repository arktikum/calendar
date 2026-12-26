import type { RefObject } from 'react'

import { useLayoutEffect, useState } from 'react'

export function useElementHeight(ref: RefObject<HTMLElement>): number {
  const [height, setHeight] = useState(0)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    const update = () => setHeight(element.clientHeight)
    const observer = new ResizeObserver(update)
    observer.observe(element)
    update()
    return () => observer.disconnect()
  }, [ref])

  return height
}
