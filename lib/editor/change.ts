import type { Block, Color, Container, Email } from "@/lib/email/model"

import { newColumns, newSection } from "./newParts"
import {
  changeInside,
  inside,
  isSection,
  levels,
  mostColumns,
  parentOf,
  type Part,
  partAt,
  type Path,
  pathOf,
  samePath,
  type Section,
  startsWith,
} from "./parts"

/**
 * Everything somebody can do to an email. Nothing here changes what it is given:
 * each function returns a new email, or the same one if it isn't possible, and
 * the path of what it was about.
 *
 * `root` is what is being made: [] for an email, or [0] for a single section that
 * somebody keeps for later. Then nothing can be put beside it, and it can't be
 * deleted.
 */
export type Changed = { email: Email; path?: Path }

/** What people move around. */
export type Movable = Section | Block

/**
 * Whether a part may be put at `to`: [2] is in front of the third section, where a
 * block gets a section of its own, and [2, 0, 1, 0] is a place in a column.
 */
export function canPut(email: Email, part: Movable, to: Path, root: Path = []) {
  if (to.length <= root.length || !startsWith(to, root)) return false
  if (to.length === levels.block ? isSection(part) : to.length !== levels.section) {
    return false
  }
  const parent = parentOf(to)
  const holder = parent.length ? partAt(email, parent) : email
  return !!holder && to.at(-1)! >= 0 && to.at(-1)! <= inside(holder).length
}

/** Puts a part at `to`, in front of what is there now. Always a copy of its own. */
export function addPart(
  email: Email,
  part: Movable,
  to: Path,
  root: Path = []
): Changed {
  if (!canPut(email, part, to, root)) return { email }
  const copy = structuredClone(part)
  const done = put(email, copy, to)
  return { email: done, path: pathOf(done, copy) }
}

function put(email: Email, part: Movable, to: Path) {
  const fitting =
    to.length === levels.section && !isSection(part)
      ? newSection(
          [{ type: "container", blocks: [part] }],
          backgroundNear(email, to[0])
        )
      : part
  return changeInside(email, parentOf(to), (parts) =>
    parts.toSpliced(to.at(-1)!, 0, fitting)
  )
}

/** A new section looks like the one above it, or else like the one below. */
export function backgroundNear({ stripes }: Email, at: number): Color | undefined {
  const near = stripes[at - 1]?.structures.at(-1) ?? stripes[at]?.structures[0]
  return stripes.length ? near?.background : "#ffffff"
}

/**
 * Deletes a block, a section or an empty column. A section that has nothing left
 * stays, and says that something can be dropped there.
 */
export function removePart(email: Email, path: Path, root: Path = []): Email {
  const part = partAt(email, path)
  if (!part) return email
  if (part.type === "container") {
    const row = partAt(email, parentOf(path))
    if (part.blocks.length || row?.type !== "structure") return email
    return row.containers.length > 1
      ? changeInside(email, parentOf(path), (all) => all.toSpliced(path.at(-1)!, 1))
      : removePart(email, sectionOf(path), root)
  }
  if (part.type === "structure" || path.length <= root.length) return email
  const without = changeInside(email, parentOf(path), (parts) =>
    parts.toSpliced(path.at(-1)!, 1)
  )
  return isSection(part) ? without : withoutEmptyRow(without, rowOf(path))
}

/** Only one of several: there, nobody would see what is empty or why. */
function withoutEmptyRow(email: Email, row: Path) {
  const section = partAt(email, sectionOf(row))
  const several = section && inside(section).length > 1
  return several && isEmpty(partAt(email, row))
    ? changeInside(email, sectionOf(row), (rows) => rows.toSpliced(row.at(-1)!, 1))
    : email
}

export const isEmpty = (part?: Part): boolean =>
  !!part &&
  (part.type === "stripe" || part.type === "structure" || part.type === "container") &&
  inside(part).every(isEmpty)

export const sectionOf = (path: Path) => path.slice(0, levels.section)
export const rowOf = (path: Path) => path.slice(0, levels.row)
export const columnOf = (path: Path) => path.slice(0, levels.column)

/** Moves a part to `to`, counted before anything has moved. */
export function movePart(email: Email, from: Path, to: Path, root: Path = []): Changed {
  const part = partAt(email, from)
  const stays = { email, path: from }
  if (!part || part.type === "structure" || part.type === "container") return stays
  if (from.length <= root.length || !canPut(email, part, to, root)) return stays
  // The only block of a section takes it along, with its colors and spaces.
  if (from.length > to.length && isAlone(email, from)) {
    const { email: moved, path } = movePart(email, sectionOf(from), to, root)
    return { email: moved, path: path && [...path, ...from.slice(1)] }
  }
  if (from.length === to.length && samePath(parentOf(from), parentOf(to))) {
    const [at, before] = [from.at(-1)!, to.at(-1)!]
    // In front of itself or right behind itself is where it already is.
    if (before === at || before === at + 1) return stays
    const target = before > at ? before - 1 : before
    const moved = changeInside(email, parentOf(from), (parts) =>
      parts.toSpliced(at, 1).toSpliced(target, 0, part)
    )
    return { email: moved, path: [...parentOf(from), target] }
  }
  // In first and out afterwards, so that `to` still counts. It has to be another
  // object than the one that is taken out.
  const copy = { ...part }
  const both = put(email, copy, to)
  const old = pathOf(both, part)!
  const done = withoutEmptySection(removePart(both, old), old, root)
  return { email: done, path: pathOf(done, copy) }
}

/** A section that lost its only block to another place has done its work. */
function withoutEmptySection(email: Email, from: Path, root: Path) {
  const row = partAt(email, rowOf(from))
  const [section] = from
  const one = row?.type === "structure" && row.containers.length === 1
  return one && !root.length && isEmpty(email.stripes[section])
    ? { ...email, stripes: email.stripes.toSpliced(section, 1) }
    : email
}

const isAlone = (email: Email, path: Path) =>
  path.slice(0, -1).every((_, level) => {
    const holder = partAt(email, path.slice(0, level + 1))
    return holder && inside(holder).length === 1
  })

/** Every column, from the first to the last. */
const allColumns = ({ stripes }: Email) =>
  stripes.flatMap(({ structures }, s) =>
    structures.flatMap(({ containers }, r) => containers.map((_, c): Path => [s, r, c]))
  )

/**
 * Where a part goes that is added with a click: behind what is selected, or behind
 * the last section. A block first fills a column that is still empty there.
 */
export function placeFor(
  email: Email,
  part: Movable,
  selected?: Path,
  root: Path = []
): Path | undefined {
  const near = selected ?? [email.stripes.length - 1]
  const behind = [near[0] + 1]
  const places: Path[] = []
  if (!isSection(part)) {
    if (near.length === levels.block) {
      places.push([...parentOf(near), near.at(-1)! + 1])
    }
    const columns = allColumns(email).filter((path) => startsWith(path, near))
    const empty = columns.find((path) => isEmpty(partAt(email, path)))
    if (empty) places.push([...empty, 0])
    places.push(behind)
    const last = columns.at(-1)
    if (last) places.push([...last, inside(partAt(email, last)!).length])
  } else places.push(behind)
  return places.find((to) => canPut(email, part, to, root))
}

/**
 * One place up or down, for everybody who doesn't drag. A block goes on into the
 * next column or section when it is at the end of its own.
 */
export function stepPart(
  email: Email,
  path: Path,
  by: 1 | -1,
  root: Path = []
): Changed {
  const at = path.at(-1) ?? 0
  const beside = [...parentOf(path), by > 0 ? at + 2 : at - 1]
  const part = partAt(email, path)
  if (!part) return { email, path }
  if (isSection(part) || canPut(email, part as Block, beside, root)) {
    return movePart(email, path, beside, root)
  }
  const columns = allColumns(email)
  const next = columns[columns.findIndex((each) => samePath(each, columnOf(path))) + by]
  if (!next) return { email, path }
  const end = by > 0 ? 0 : inside(partAt(email, next)!).length
  return movePart(email, path, [...next, end], root)
}

export function copyPart(email: Email, path: Path, root: Path = []): Changed {
  const part = partAt(email, path)
  if (!part || part.type === "structure" || part.type === "container") {
    return { email, path }
  }
  const to = [...parentOf(path), path.at(-1)! + 1]
  const { email: done, path: found = path } = addPart(email, part, to, root)
  return { email: done, path: found }
}

/** Where the part at `path` is after a change, or the section that it was in. */
export function followPart(before: Email, after: Email, path: Path) {
  const part = partAt(before, path)
  const moved = part && pathOf(after, part)
  if (moved) return moved
  const here = partAt(after, path)
  return here && (here.type !== "container" || isEmpty(here)) ? path : sectionOf(path)
}

/**
 * Where a block is after any change, or nothing if it is gone. Unlike `followPart`,
 * never another one: something is on its way to it. A changed or moved block is a
 * new object, so it is the one of its kind that wasn't there before.
 */
export function findAgain(before: Email, after: Email, path: Path) {
  const block = partAt(before, path)
  if (!block) return undefined
  const same = pathOf(after, block)
  if (same) return same
  const isNew = (at: Path) => {
    const part = partAt(after, at)
    return part?.type === block.type && !pathOf(before, part)
  }
  if (isNew(path)) return path
  const others = allColumns(after)
    .flatMap((column) =>
      inside(partAt(after, column)!).map((_, at): Path => [...column, at])
    )
    .filter(isNew)
  return others.length === 1 ? others[0] : undefined
}

/** Other settings for one part. A setting that is undefined is taken out. */
export function changePart<Kind extends Part>(
  email: Email,
  path: Path,
  settings: Partial<Omit<Kind, "type">>
): Email {
  const part = partAt(email, path)
  if (!part) return email
  const changed = withoutUndefined({ ...part, ...settings })
  return changeInside(email, parentOf(path), (parts) =>
    parts.with(path.at(-1)!, changed as Part)
  )
}

export function changeEmail(
  email: Email,
  settings: Partial<Omit<Email, "version" | "stripes">>
): Email {
  return withoutUndefined({ ...email, ...settings })
}

export function withoutUndefined<Whole extends object>(whole: Whole) {
  return Object.fromEntries(
    Object.entries(whole).filter(([, value]) => value !== undefined)
  ) as Whole
}

/**
 * Other columns for a row, each number being how wide one is beside the others.
 * No block gets lost: those of a column that goes move under the last one.
 */
export function chooseColumns(
  email: Email,
  row: Path,
  shares: readonly number[]
): Email {
  const structure = partAt(email, row)
  if (structure?.type !== "structure") return email
  if (!shares.length || shares.length > mostColumns) return email
  const { containers } = structure
  const last = shares.length - 1
  return changeInside(email, row, () =>
    newColumns(shares).map((column, at): Container => {
      const { share } = column
      const old = containers[at] ?? column
      const more = at === last ? containers.slice(at + 1) : []
      const blocks = [old, ...more].flatMap(({ blocks }) => blocks)
      return withShare({ ...old, blocks }, share)
    })
  )
}

function withShare({ share, ...container }: Container, next?: number): Container {
  void share
  return next === undefined ? container : { ...container, share: next }
}

/** No column gets narrower than this part of its row, in percent. */
const narrowest = 10

/**
 * Moves the line between the column `at` and the next one, by a part of the row
 * in percent. All shares are percent afterwards, and the other columns stay.
 */
export function changeWidths(email: Email, row: Path, at: number, by: number): Email {
  const structure = partAt(email, row)
  if (structure?.type !== "structure" || !structure.containers[at + 1]) {
    return email
  }
  const shares = percentShares(structure.containers)
  const both = shares[at] + shares[at + 1]
  const least = Math.min(narrowest, Math.floor(both / 2))
  shares[at] = Math.min(Math.max(Math.round(shares[at] + by), least), both - least)
  shares[at + 1] = both - shares[at]
  return changeInside(email, row, () =>
    structure.containers.map((each, index) => withShare(each, shares[index]))
  )
}

/** Whole numbers that are 100 together. */
export function percentShares(containers: readonly Container[]) {
  const all = containers.reduce((sum, { share = 1 }) => sum + share, 0)
  let [sum, given] = [0, 0]
  return containers.map(({ share = 1 }) => {
    sum += share
    const percent = Math.round((sum / all) * 100) - given
    given += percent
    return percent
  })
}
