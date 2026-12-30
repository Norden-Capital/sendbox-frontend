import { useCallback, useLayoutEffect, useRef } from "react"

/** The same function all the time, that always does what the last one would do. */
export function useLatest<Values extends unknown[], Result>(
  now: (...values: Values) => Result
) {
  const latest = useRef(now)
  useLayoutEffect(() => {
    latest.current = now
  })
  return useCallback((...values: Values) => latest.current(...values), [])
}
