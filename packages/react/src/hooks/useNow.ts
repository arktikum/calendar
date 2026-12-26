import { useEffect, useState } from 'react'

const UPDATE_INTERVAL = 60 * 1000

/**
 * The current time, updated every minute.
 */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), UPDATE_INTERVAL)
    return () => clearInterval(timer)
  }, [])

  return now
}
