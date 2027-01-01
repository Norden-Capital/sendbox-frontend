import { useEffect, useRef, useState } from "react"

/** In px: between two cards, and the narrowest card in a line */
const gap = 18
const least = 197
const most = 6

/**
 * For a list of cards, saved or pre-built: six in a row from a screen of 1400 px on and
 * never more, five down to about 1280, fewer only where there is no room for them.
 */
export const cardGrid =
  "grid grid-cols-[repeat(auto-fill,minmax(max(199px,(100%-91px)/6),1fr))] gap-x-4.5 gap-y-6.5 empty:hidden"

/**
 * Puts the width of a card into --card, from which all in it gets its size.
 * `there` says when the list is. Somebody else may already have a ref on it.
 */
export function useCardWidth(
  there = true,
  given?: React.RefObject<HTMLUListElement | null>
) {
  const own = useRef<HTMLUListElement>(null)
  const list = given ?? own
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
  }, [there, list])
  return list
}

/** The same, and how many there are in a row */
export function useCardsInRow(there: boolean) {
  const list = useCardWidth(there)
  const [inRow, setInRow] = useState(most)
  useEffect(() => {
    const element = list.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      const columns = getComputedStyle(element).gridTemplateColumns
      if (columns.endsWith("px")) setInRow(columns.split(" ").length)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [there, list])
  return [list, inRow] as const
}

/** How wide a card is in a line that goes on to the right: as many are seen as above. */
export function cardInLine(room: number) {
  const count = Math.max(1, Math.min(most, Math.floor((room + gap) / (least + gap))))
  return (room - (count - 1) * gap) / count
}

/** To the next card */
export const stepOf = (card: number) => card + gap
