import { useEffect, useRef } from "react"

/** For a list of cards */
export const cardGrid =
  "grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-x-4.5 gap-y-6.5 empty:hidden"

/**
 * Puts the width of a card into --card, from which all in it gets its size.
 * `there` says when the list is.
 */
export function useCardWidth(there = true) {
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const element = list.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      // Of a column, as the card itself follows --card
      const width = parseFloat(getComputedStyle(element).gridTemplateColumns)
      if (width) element.style.setProperty("--card", String(width))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [there])
  return list
}
