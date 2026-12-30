import type { Box } from "./dropPlaces"

/**
 * Where the small bars on the email go. Everything is in px of the canvas. `view`
 * is the part of it that is in sight.
 */

export type Size = { width: number; height: number }

/** In a long text, the bar stays at the upper edge of what is in sight. */
export type TextBarPlace = {
  how: "above" | "below" | "edge"
  left: number
  top: number
}

/** Between a part and its bar */
const away = 12
/** Beside a part, where nothing has to be pointed at in between */
const beside = 14
/** With this much of a text in sight, it is a long one. */
const long = 200

/**
 * The bar for writing never lies on its own text: above it, or below if there is
 * no room, and beside a long one.
 */
export function placeTextBar(text: Box, bar: Size, view: Box): TextBarPlace {
  const [right, bottom] = [text.left + text.width, text.top + text.height]
  const viewRight = view.left + view.width
  const viewBottom = view.top + view.height
  const left = Math.max(view.left, Math.min(right, viewRight) - bar.width)
  const above = text.top - bar.height - away
  if (above >= view.top && above + bar.height <= viewBottom) {
    return { how: "above", left, top: above }
  }
  const below = bottom + away
  const isLong = bottom - view.top > long
  const free = [right + beside, text.left - beside - bar.width].find(
    (at) => at >= view.left && at + bar.width <= viewRight
  )
  const fitsBelow = below >= view.top && below + bar.height <= viewBottom
  if (fitsBelow && (!isLong || free === undefined)) {
    return { how: "below", left, top: below }
  }
  const edge = free ?? Math.max(view.left, viewRight - bar.width)
  return { how: "edge", left: edge, top: view.top }
}

const overlap = (one: Box, other: Box, room = 0) =>
  one.left < other.left + other.width + room &&
  one.left + one.width + room > other.left &&
  one.top < other.top + other.height &&
  one.top + one.height > other.top

/**
 * The bar with the name gives way: above the part, else to the left of it, else
 * nowhere, as the panel has the same buttons. `covers` says whether words of
 * another part are in a place.
 */
export function placeNameBar(
  part: Box,
  bar: Size,
  view: Box,
  textBar: Box | undefined,
  covers: (place: Box) => boolean
): { left: number; top: number } | undefined {
  const upper = Math.max(part.top, view.top)
  const places = [
    { left: part.left, top: part.top - bar.height - away },
    ...(upper < part.top + part.height
      ? [{ left: part.left - bar.width - beside, top: upper }]
      : []),
  ]
  return places.find((at) => {
    const place = { ...at, ...bar }
    return (
      at.left >= view.left &&
      at.left + bar.width <= view.left + view.width &&
      at.top >= view.top &&
      at.top + bar.height <= view.top + view.height &&
      !(textBar && overlap(place, textBar, 8)) &&
      !covers(place)
    )
  })
}
