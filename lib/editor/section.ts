import { type Color, emailWidth, type Structure } from "@/lib/email/model"
import { sides, usualGap, usualRowPadding } from "@/lib/email/render"

import { withoutUndefined } from "./change"
import type { Section } from "./parts"

/**
 * The settings of a section. In the model it can have several rows, which people
 * don't know: then a setting is about all of them together.
 */

const hasColumns = ({ containers }: Structure) => containers.length > 1

const spaceOf = (row: Structure) => sides(row.padding ?? usualRowPadding)

export function sectionSettings(section: Section) {
  const { structures: rows, padding = 0 } = section
  const [first, last] = [rows[0], rows.at(-1)!]
  const several = rows.filter(hasColumns)
  // Only where it is clear which row is meant
  const columnsRow =
    rows.length === 1 ? 0 : several.length === 1 ? rows.indexOf(several[0]) : undefined
  const row = several[0]
  return {
    background: rows.find((each) => each.background)?.background ?? section.background,
    above: padding + spaceOf(first)[0],
    below: padding + spaceOf(last)[2],
    beside: Math.max(...rows.map((each) => spaceOf(each)[1])),
    columnsRow,
    between: row && (row.gap ?? usualGap),
    align: row && (row.align ?? "top"),
    onPhone: row && (row.onPhone ?? "stack"),
    radius: rows.length === 1 ? (first.radius ?? 0) : undefined,
  }
}

const eachRow = (
  section: Section,
  change: (row: Structure, at: number) => Partial<Structure>
): Section => ({
  ...section,
  structures: section.structures.map((row, at) =>
    withoutUndefined({ ...row, ...change(row, at) })
  ),
})

/** A stripe with a color of its own goes from one edge of the window to the other. */
export function setBackground(section: Section, color?: Color): Section {
  const next = eachRow(section, () => ({ background: color }))
  return section.background ? withoutUndefined({ ...next, background: color }) : next
}

/** Above and below, or at both sides. In px. */
export function setSpace(
  section: Section,
  where: "above" | "below" | "beside",
  size: number
): Section {
  const last = section.structures.length - 1
  // The space of the stripe is the same above and below. The rows can say both.
  const extra = where === "beside" ? 0 : (section.padding ?? 0)
  const next = eachRow(section, (row, at) => {
    let [top, right, bottom, left] = spaceOf(row)
    if (!at) top += extra
    if (at === last) bottom += extra
    if (where === "beside") right = left = size
    else if (where === "above") top = at ? top : size
    else bottom = at === last ? size : bottom
    return { padding: [top, right, bottom, left] }
  })
  return extra ? withoutUndefined({ ...next, padding: undefined }) : next
}

/** For the rows that have something beside each other */
export const setColumns = (
  section: Section,
  settings: Pick<Structure, "gap" | "align" | "onPhone">
): Section => eachRow(section, (row) => (hasColumns(row) ? settings : {}))

export const setRadius = (section: Section, radius: number): Section =>
  eachRow(section, () => ({ radius: radius || undefined }))

/** More would leave nothing for what is in it. */
export const mostBeside = emailWidth / 4
