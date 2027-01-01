import { useCallback, useEffect, useRef, useState } from "react"

import type { Icon } from "@/components/icons/iconsax"
import type { Dragged, DropPlace } from "@/lib/editor/dropPlaces"
import type { Email } from "@/lib/email/model"

type Point = readonly [x: number, y: number]

/** What it looks like in the hand: a section as it is, a block as its sign. */
type Held = Dragged & { name: string; Icon?: Icon; picture?: Email }

export type Drag = Held & {
  /** Of the pointer, in the window */
  at: Point
  place?: DropPlace
}

/** So far a press may shake and still be a click. */
const slack = 4
/** This close to the edge of the canvas, it scrolls. */
const scrollEdge = 48

/**
 * Dragging with the pointer, from the tools or inside the email. `findPlace` says
 * where something would land, for a point in the window.
 */
export function useDrag({
  scroller,
  findPlace,
  isCovered,
  onDrop,
}: {
  scroller: React.RefObject<HTMLElement | null>
  findPlace: (dragged: Dragged, at: Point) => DropPlace | undefined
  /** Where something lies over the canvas, that doesn't scroll. */
  isCovered?: (at: Point) => boolean
  onDrop: (dragged: Dragged, place: DropPlace) => void
}) {
  const [drag, setDrag] = useState<Drag>()
  const latest = useRef({ findPlace, isCovered, onDrop })
  const stop = useRef<() => void>(undefined)
  useEffect(() => {
    latest.current = { findPlace, isCovered, onDrop }
  })
  useEffect(() => () => stop.current?.(), [])

  /** On pointerdown. `onClick` is for a press that never became a drag. */
  const press = useCallback(
    (event: React.PointerEvent, dragged: Held | undefined, onClick?: () => void) => {
      if (event.button || stop.current) return
      const start: Point = [event.clientX, event.clientY]
      let at = start
      let moving = false
      let timer = 0

      const show = () => {
        if (!dragged) return
        setDrag({ ...dragged, at, place: latest.current.findPlace(dragged, at) })
      }
      const scroll = () => {
        const box = scroller.current?.getBoundingClientRect()
        const isOver = box && at[0] > box.left && at[0] < box.right
        if (isOver && !latest.current.isCovered?.(at)) {
          const up = Math.min(at[1] - box.top - scrollEdge, 0)
          const down = Math.max(at[1] - box.bottom + scrollEdge, 0)
          const by = Math.max(-18, Math.min(18, (up + down) / 3))
          if (by) {
            scroller.current!.scrollTop += by
            show()
          }
        }
        timer = requestAnimationFrame(scroll)
      }
      const move = (event: PointerEvent) => {
        at = [event.clientX, event.clientY]
        if (!dragged) return
        if (!moving) {
          if (Math.hypot(at[0] - start[0], at[1] - start[1]) < slack) return
          moving = true
          timer = requestAnimationFrame(scroll)
        }
        show()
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
        const place = moving && dragged && latest.current.findPlace(dragged, at)
        end()
        if (place) latest.current.onDrop(dragged, place)
        else if (!moving) onClick?.()
      }
      const key = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return
        event.preventDefault()
        event.stopPropagation()
        end()
      }
      window.addEventListener("pointermove", move)
      window.addEventListener("pointerup", up)
      window.addEventListener("pointercancel", end)
      window.addEventListener("blur", end)
      window.addEventListener("keydown", key, true)
      stop.current = end
    },
    [scroller]
  )

  return { drag, press }
}

export type Press = ReturnType<typeof useDrag>["press"]
