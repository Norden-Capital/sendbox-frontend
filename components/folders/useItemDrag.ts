import { useCallback, useEffect, useRef, useState } from "react"

import type { PlaceId } from "@/lib/folders"
import { useLatest } from "@/lib/useLatest"

import type { Item } from "./items"

type Point = readonly [x: number, y: number]

export type ItemDrag = {
  items: Item[]
  /** Where it began. From then on, the hand is moved without React. */
  start: Point
  /** What would take it now. Nothing if it can't land there. */
  over?: PlaceId
}

/** So far a press may shake and still be a click. */
const slack = 5
/** This close to the edge of the page, it scrolls. */
const scrollEdge = 56

/** What can take something says so with data-drop: the id of a folder, or this. */
export const topDrop = "top"
export const dropOf = (id: PlaceId) => ({ "data-drop": id ?? topDrop })

export const handAt = ([x, y]: Point) => `translate(${x + 12}px, ${y + 10}px)`

/**
 * Takes cards to a folder, with a mouse or a pen. A finger scrolls the page instead,
 * and has "Move to…".
 */
export function useItemDrag({
  getItems,
  canDrop,
  onDrop,
}: {
  /** All that come along with this card */
  getItems: (id: string) => Item[]
  canDrop: (items: Item[], to: PlaceId) => boolean
  onDrop: (items: Item[], to: PlaceId) => void
}) {
  const [drag, setDrag] = useState<ItemDrag>()
  const hand = useRef<HTMLDivElement>(null)
  const stop = useRef<() => void>(undefined)
  const take = useLatest(getItems)
  const fits = useLatest(canDrop)
  const drop = useLatest(onDrop)
  useEffect(() => () => stop.current?.(), [])

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const target = event.target as Element
      const card = target.closest<HTMLElement>("[data-item]")
      if (!card || event.button || event.pointerType === "touch" || stop.current) return
      if (target.closest("button")) return
      const page = card.closest("main")
      const start: Point = [event.clientX, event.clientY]
      let at = start
      let items: Item[] | undefined
      let over: PlaceId | undefined
      let timer = 0

      const look = () => {
        const found = document.elementFromPoint(...at)?.closest("[data-drop]")
        const id = found?.getAttribute("data-drop")
        const to = id === topDrop ? null : (id ?? undefined)
        const now = to !== undefined && fits(items!, to) ? to : undefined
        if (now === over) return
        over = now
        setDrag((old) => old && { ...old, over: now })
      }
      const scroll = () => {
        const box = page?.getBoundingClientRect()
        if (box && at[0] > box.left && at[0] < box.right) {
          const up = Math.min(at[1] - box.top - scrollEdge, 0)
          const down = Math.max(at[1] - box.bottom + scrollEdge, 0)
          const by = Math.max(-18, Math.min(18, (up + down) / 3))
          if (by) {
            page!.scrollTop += by
            look()
          }
        }
        timer = requestAnimationFrame(scroll)
      }
      const move = (event: PointerEvent) => {
        at = [event.clientX, event.clientY]
        if (!items) {
          if (Math.hypot(at[0] - start[0], at[1] - start[1]) < slack) return
          items = take(card.dataset.item!)
          if (!items.length) return end()
          getSelection()?.removeAllRanges()
          setDrag({ items, start: at })
          timer = requestAnimationFrame(scroll)
        }
        if (hand.current) hand.current.style.transform = handAt(at)
        look()
      }
      const end = () => {
        cancelAnimationFrame(timer)
        window.removeEventListener("pointermove", move)
        window.removeEventListener("pointerup", up)
        window.removeEventListener("pointercancel", end)
        window.removeEventListener("blur", end)
        window.removeEventListener("keydown", key, true)
        stop.current = undefined
        setDrag(undefined)
      }
      const up = () => {
        end()
        if (!items) return
        ignoreClick()
        setTimeout(heedClicks)
        if (over !== undefined) drop(items, over)
      }
      const key = (event: KeyboardEvent) => {
        if (event.key !== "Escape" || !items) return
        event.preventDefault()
        event.stopPropagation()
        end()
        // The button is still down. Letting go of it opens nothing.
        ignoreClick()
        window.addEventListener("pointerup", () => setTimeout(heedClicks), {
          once: true,
        })
      }
      window.addEventListener("pointermove", move)
      window.addEventListener("pointerup", up)
      window.addEventListener("pointercancel", end)
      window.addEventListener("blur", end)
      window.addEventListener("keydown", key, true)
      stop.current = end
    },
    [take, fits, drop]
  )

  return { drag, hand, onPointerDown }
}

/** After a drag, the browser still tells of a click on what was let go over. */
const ignore = (event: MouseEvent) => {
  event.preventDefault()
  event.stopPropagation()
}
const ignoreClick = () => window.addEventListener("click", ignore, true)
const heedClicks = () => window.removeEventListener("click", ignore, true)
