"use client"

import { useLayoutEffect, useMemo, useState } from "react"

import { CanvasLayer } from "@/components/editor/canvas"
import type { CanvasHandle } from "@/components/editor/useCanvas"
import type { useParts } from "@/components/editor/useParts"
import { type Boxes, scaleBox } from "@/lib/editor/dropPlaces"
import type { Path } from "@/lib/editor/parts"
import { emailWidth } from "@/lib/email/model"

import type { Lay } from "./room"

/** What the sheet needs, so that the email in it can be edited */
export type EditingProps = ReturnType<typeof useParts>["onCanvas"] & {
  layer: React.RefObject<HTMLDivElement | null>
  scroller: React.RefObject<HTMLDivElement | null>
  /** In the structure */
  pointedAt?: Path
  /** Gets where each part is, in px from where the layer starts. */
  boxesRef: React.RefObject<Boxes>
}

/** What counts as a phone for an email. In px, without a width it is a computer. */
export const screenOf = (width = Infinity) =>
  width > emailWidth ? "computer" : "phone"

/**
 * Lies exactly over the email and takes the mouse: what is pointed at, what is selected,
 * the bars and the lines. All of that has its real size, however small the email is.
 */
export function Editing({
  canvas,
  width,
  lay,
  off,
  beside,
  boxesRef,
  ...props
}: EditingProps & {
  canvas: CanvasHandle
  /** Of the page in real, in px */
  width: number
  lay: Lay
  /** The page is on its way to something else. All of this only fades. */
  off: boolean
  /** The room on the left of the page, and how much there is */
  beside: { room: HTMLElement | null; free: number }
}) {
  // While it fades, it stays as it was.
  const [drawn, setDrawn] = useState(lay)
  const { scale, page: seen, inner } = drawn
  if (!off && (scale !== lay.scale || seen !== lay.page || inner !== lay.inner)) {
    setDrawn(lay)
  }

  useLayoutEffect(() => {
    boxesRef.current = new Map(
      [...canvas.boxes].map(([path, box]) => [path, scaleBox(box, scale)])
    )
  }, [boxesRef, canvas.boxes, scale])

  const wide = width * scale
  const high = canvas.height * scale
  const page = useMemo(
    () => ({ left: (wide - seen) / 2 - inner, top: 0, width: seen, height: high }),
    [wide, high, seen, inner]
  )
  return (
    <div
      data-off={off || undefined}
      className="sheet-marks"
      style={{ width: wide, height: high }}
    >
      <CanvasLayer
        {...props}
        canvas={canvas}
        scale={scale}
        page={page}
        beside={beside.room ? { ...beside, room: beside.room, wide } : undefined}
        screen={screenOf(width)}
      />
    </div>
  )
}
