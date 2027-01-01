import type { Email } from "@/lib/email/model"

import { canPut, isEmpty, type Movable } from "./change"
import { firstLine, firstWords } from "./keep"
import {
  isSection,
  levels,
  type Part,
  partAt,
  type Path,
  pathText,
  type Section,
  startsWith,
} from "./parts"

/** An email as a list of lines: its sections, and below the open ones what is in them. */
export type Line = {
  path: Path
  part: Part
  /** How far it is set in: 1 is a section */
  level: number
  /** Which column of its section it is. Only one of several has a line. */
  column?: number
  /** Whether a section has lines of its own to show */
  opens: boolean
  /** Its place among those beside it, from 1, and how many they are */
  place: number
  count: number
}

/**
 * Rows have no line, as nobody knows them: the blocks of a row with one column lie
 * directly in the section.
 */
export function linesOf({ stripes }: Email, open: ReadonlySet<number>): Line[] {
  return stripes.flatMap((section, s) => {
    const inIt = linesIn(section, s)
    const line: Line = {
      path: [s],
      part: section,
      level: 1,
      opens: !!inIt.length,
      place: s + 1,
      count: stripes.length,
    }
    return open.has(s) ? [line, ...inIt] : [line]
  })
}

function linesIn({ structures }: Section, s: number) {
  let columns = 0
  const lines = structures.flatMap(({ containers }, r) =>
    containers.flatMap((part, c): Omit<Line, "place" | "count">[] => {
      const several = containers.length > 1
      const level = several ? 3 : 2
      const blocks = part.blocks.map((part, b) => {
        return { path: [s, r, c, b], part, level, opens: false }
      })
      if (!several) return blocks
      columns += 1
      const column = { path: [s, r, c], part, level: 2, column: columns, opens: false }
      return [column, ...blocks]
    })
  )
  const beside = (one: (typeof lines)[number], at: number) => {
    // In a column: those of the same column. Otherwise all that are as far in.
    const same = lines.filter(
      ({ level, path }) =>
        level === one.level && (level === 2 || startsWith(path, one.path.slice(0, 3)))
    )
    return { ...lines[at], place: same.indexOf(one) + 1, count: same.length }
  }
  return lines.map(beside)
}

/** The line of a part, or of what it lies in if it has none. -1: there is none. */
export function lineOf(lines: readonly Line[], path: Path) {
  let found = -1
  lines.forEach(({ path: start }, at) => {
    if (startsWith(path, start)) found = at
  })
  return found
}

/** What tells a part apart from others of its kind, or nothing */
export function ownName(part: Part): string {
  if (part.type === "stripe") {
    const blocks = part.structures
      .flatMap(({ containers }) => containers)
      .flatMap(({ blocks }) => blocks)
    return firstWords(part) || blocks.map(pictureName).find(Boolean) || ""
  }
  if (part.type === "structure" || part.type === "container") return ""
  return firstLine([part]) || pictureName(part)
}

const pictureName = (part: Part) =>
  part.type === "image" || part.type === "video" ? part.alt.trim() : ""

/** Where something lands in the list: in front of this line, or into it */
export type ListPlace = { to: Path; line: number; level: number; into?: boolean }

/** This much of the line of a section is in front of it, for a block. */
const before = 0.25

/**
 * Where a part lands that is let go at `y`, counted in lines from the top. The same
 * places as in the email: between sections, and between the blocks of a column.
 */
export function listPlaceAt(
  email: Email,
  lines: readonly Line[],
  part: Movable,
  y: number,
  root: Path = []
): ListPlace | undefined {
  const place = isSection(part)
    ? betweenSections(email, lines, y)
    : forBlock(email, lines, y)
  return place && canPut(email, part, place.to, root) ? place : undefined
}

function betweenSections({ stripes }: Email, lines: readonly Line[], y: number) {
  const starts = stripes.map((_, s) => lineOf(lines, [s]))
  const at = starts.findIndex(
    (start, s) => y < (start + (starts[s + 1] ?? lines.length)) / 2
  )
  const to = at < 0 ? stripes.length : at
  return { to: [to], line: starts[to] ?? lines.length, level: 1 }
}

function forBlock(
  email: Email,
  lines: readonly Line[],
  y: number
): ListPlace | undefined {
  if (y >= lines.length) {
    return { to: [email.stripes.length], line: lines.length, level: 1 }
  }
  const at = Math.max(0, Math.floor(y))
  const { path, part, level } = lines[at]
  const rest = y - at
  if (path.length === levels.block) {
    const by = rest < 0.5 ? 0 : 1
    return { to: [...path.slice(0, -1), path.at(-1)! + by], line: at + by, level }
  }
  if (path.length === levels.column) {
    const into = isEmpty(part)
    return { to: [...path, 0], line: into ? at : at + 1, level: level + 1, into }
  }
  if (rest < before) return { to: path, line: at, level: 1 }
  // An open one gets it where the line can show it: as its first.
  const next = lines[at + 1]
  if (next && startsWith(next.path, path)) {
    const first = next.path.length === levels.column ? at + 1 : at
    const column = next.path.slice(0, levels.column)
    const into = isEmpty(partAt(email, column))
    return {
      to: [...column, 0],
      line: into ? first : first + 1,
      level: first > at ? 3 : 2,
      into,
    }
  }
  const row = (part as Section).structures.length - 1
  const { containers } = (part as Section).structures[row] ?? { containers: [] }
  const column = containers.length - 1
  if (column < 0) return undefined
  const end = containers[column].blocks.length
  return { to: [...path, row, column, end], line: at, level: 1, into: true }
}

/**
 * Where each section is after any change, by where it was. One that was changed is a
 * new object, but what wasn't touched in it is still the same.
 */
export function followSections({ stripes: old }: Email, { stripes: now }: Email) {
  const found = new Map<number, number>()
  const taken = new Set<number>()
  const match = (
    is: (before: Section, after: Section, s: number, n: number) => boolean
  ) =>
    old.forEach((before, s) => {
      if (found.has(s)) return
      const n = now.findIndex((after, n) => !taken.has(n) && is(before, after, s, n))
      if (n < 0) return
      found.set(s, n)
      taken.add(n)
    })
  match((before, after) => before === after)
  const left = old.flatMap((section, s) => (found.has(s) ? [] : blocksOf(section)))
  const known = new Set<unknown>(left)
  match((before, after) => {
    if (!blocksOf(after).some((block) => known.has(block))) return false
    const own = new Set<unknown>(blocksOf(before))
    return blocksOf(after).some((block) => own.has(block))
  })
  // All of it is new. It stayed where it was if as many are there as before.
  match((_, __, s, n) => old.length === now.length && s === n)
  return found
}

const blocksOf = ({ structures }: Section) =>
  structures.flatMap(({ containers }) => containers).flatMap(({ blocks }) => blocks)

/** Whether a part, or what it lies in, isn't shown on a screen */
export function isHiddenOn(email: Email, path: Path, screen: "computer" | "phone") {
  return path.some((_, level) => {
    const part = partAt(email, path.slice(0, level + 1))
    return !!part && "showOn" in part && !!part.showOn && part.showOn !== screen
  })
}

export const lineKey = ({ path }: Line) => pathText(path)
