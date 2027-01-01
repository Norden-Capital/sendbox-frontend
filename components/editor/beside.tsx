import { createPortal } from "react-dom"

import type { Box } from "@/lib/editor/dropPlaces"

import { viewEdge } from "./useView"

/**
 * Room on the left of a page that cuts off what stands over its edge. Bars and words
 * can stand there, as if the page went on.
 */
export type BesideProps = {
  /** As high as what can be seen of the page, and with its left edge in the middle of it */
  room: HTMLElement
  /** How much room there is, in px */
  free: number
  /** Of the layer over the email, in px */
  wide: number
}

/** What is in it has the same places as on the layer. `view` is what can be seen of that. */
export function Beside({
  room,
  wide,
  view,
  children,
}: BesideProps & { view: Box; children: React.ReactNode }) {
  return createPortal(
    <div
      className="pointer-events-none absolute"
      style={{ left: -wide / 2, top: viewEdge - view.top, width: wide }}
    >
      {children}
    </div>,
    room
  )
}
