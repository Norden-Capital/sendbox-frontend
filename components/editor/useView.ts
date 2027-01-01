import { useLayoutEffect, useState } from "react"

import type { Box } from "@/lib/editor/dropPlaces"

type Element = React.RefObject<HTMLElement | null>

const same = <Kind extends object>(one: Kind | undefined, other: Kind) =>
  !!one &&
  Object.entries(other).every(([name, value]) => one[name as keyof Kind] === value)

/** This much of what is in sight stays free at its edges. */
export const viewEdge = 6

/** The part of the canvas that is in sight, in px from where `zero` starts */
export function useView(scroller: Element, zero: Element, changed: unknown) {
  const [view, setView] = useState<Box>()
  useLayoutEffect(() => {
    const area = scroller.current!
    const read = () => {
      // Both can come at once. Then the observer below is the first to find it.
      if (!area.clientWidth || !zero.current) return
      const from = zero.current.getBoundingClientRect()
      const to = area.getBoundingClientRect()
      const next = {
        left: to.left - from.left + viewEdge,
        top: to.top - from.top + viewEdge,
        width: area.clientWidth - 2 * viewEdge,
        height: area.clientHeight - 2 * viewEdge,
      }
      setView((old) => (same(old, next) ? old : next))
    }
    read()
    area.addEventListener("scroll", read, { passive: true })
    const observer = new ResizeObserver(read)
    observer.observe(area)
    return () => {
      area.removeEventListener("scroll", read)
      observer.disconnect()
    }
  }, [scroller, zero, changed])
  return view
}
