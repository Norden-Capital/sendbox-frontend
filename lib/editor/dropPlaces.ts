import type { Email } from "@/lib/email/model"

import { isEmpty, type Movable } from "./change"
import { inside, isSection, levels, partAt, type Path, pathText } from "./parts"

/** In px of the canvas. */
export type Box = { left: number; top: number; width: number; height: number }

/** Where each part is drawn, by its path as text. */
export type Boxes = ReadonlyMap<string, Box>

/** The same where everything is drawn larger or smaller. */
export const scaleBox = ({ left, top, width, height }: Box, scale: number): Box => ({
  left: left * scale,
  top: top * scale,
  width: width * scale,
  height: height * scale,
})

/** As much of a box as lies in another one, and not closer than `away` to its edge. */
export function keepInside(box: Box, around: Box, away: number): Box {
  const left = Math.max(box.left, around.left + away)
  const top = Math.max(box.top, around.top + away)
  const right = Math.min(box.left + box.width, around.left + around.width - away)
  const bottom = Math.min(box.top + box.height, around.top + around.height - away)
  return {
    left,
    top,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  }
}

/** Where something lands, and the line or area that says so. */
export type DropPlace = { to: Path; mark: Box; area?: boolean }

export type Dragged = { part: Movable; from?: Path }

const thick = 4
/** This close to the edge of a section, a block gets a section of its own. */
const edge = 10

/**
 * Where a part lands when it is let go at a point: in the nearest column, or
 * between two sections.
 */
export function dropPlaceAt(
  email: Email,
  boxes: Boxes,
  { part }: Dragged,
  [x, y]: readonly [number, number],
  root: Path = []
): DropPlace | undefined {
  const box = (path: Path) => boxes.get(pathText(path))

  /** The part of a holder that the point is in, or the nearest one. */
  const nearest = (holder: Path): Path | undefined => {
    let [found, least]: [Path | undefined, number] = [undefined, Infinity]
    const count = inside(holder.length ? partAt(email, holder)! : email).length
    for (let at = 0; at < count; at++) {
      const here = box([...holder, at])
      if (!here) continue
      const away =
        Math.max(here.left - x, x - here.left - here.width, 0) +
        Math.max(here.top - y, y - here.top - here.height, 0)
      if (away < least) [found, least] = [[...holder, at], away]
    }
    return found
  }

  /** The line between two parts that are below each other. */
  const between = (holder: Path): DropPlace | undefined => {
    const parts = inside(holder.length ? partAt(email, holder)! : email)
    if (!parts.length) {
      const mark = box(holder)
      return mark && { to: [...holder, 0], mark, area: true }
    }
    const drawn = parts.map((_, at) => box([...holder, at]))
    const middle = (each?: Box) => (each ? each.top + each.height / 2 : -Infinity)
    const behind = drawn.findIndex((each) => y < middle(each))
    const at = behind < 0 ? drawn.length : behind
    const [before, after] = [drawn[at - 1], drawn[at]]
    const like = after ?? before
    if (!like) return undefined
    const end = before && before.top + before.height
    const line = end === undefined ? like.top : after ? (end + after.top) / 2 : end
    return {
      to: [...holder, at],
      mark: {
        left: like.left,
        top: line - thick / 2,
        width: like.width,
        height: thick,
      },
    }
  }

  if (isSection(part)) return root.length ? undefined : between([])
  const section = root.length ? root : nearest([])
  const drawn = section && box(section)
  if (!drawn) return between([])
  if (!root.length) {
    const near = Math.min(edge, drawn.height / 4)
    const inTheMiddle = y >= drawn.top + near && y < drawn.top + drawn.height - near
    const outside = y < drawn.top || y >= drawn.top + drawn.height
    if (outside || (!inTheMiddle && !isEmpty(partAt(email, section)))) {
      return between([])
    }
  }
  let column: Path | undefined = section
  while (column && column.length < levels.column) column = nearest(column)
  return column && between(column)
}
