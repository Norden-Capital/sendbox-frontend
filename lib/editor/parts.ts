import type { Block, Container, Email, Stripe, Structure } from "@/lib/email/model"

/**
 * People only know two things: blocks, and sections that hold them in columns. In
 * the model, a section is a stripe. It usually has one structure, but ready-made
 * ones can have several rows. Structures and containers come and go by themselves.
 */
export type Section = Stripe

/** Anything in an email. */
export type Part = Section | Structure | Container | Block

/**
 * Where a part is: which stripe, which structure in it, and so on. [0, 2] is the
 * third structure of the first stripe, and [] is the whole email.
 */
export type Path = readonly number[]

/** How deep a part lies, which is also how long its path is. */
export const levels = { section: 1, row: 2, column: 3, block: 4 }

export const mostColumns = 4

export const isSection = (part: Part): part is Section => part.type === "stripe"

/** What lies directly inside. */
export function inside(holder: Email | Part): readonly Part[] {
  if ("stripes" in holder) return holder.stripes
  if (holder.type === "stripe") return holder.structures
  if (holder.type === "structure") return holder.containers
  if (holder.type === "container") return holder.blocks
  return []
}

function withInside(holder: Email | Part, parts: readonly Part[]) {
  if ("stripes" in holder) return { ...holder, stripes: parts as Stripe[] }
  if (holder.type === "stripe") {
    return { ...holder, structures: parts as Structure[] }
  }
  if (holder.type === "structure") {
    return { ...holder, containers: parts as Container[] }
  }
  if (holder.type === "container") return { ...holder, blocks: parts as Block[] }
  return holder
}

export function partAt(email: Email, path: Path): Part | undefined {
  let found: Email | Part | undefined = email
  for (const at of path) found = found && inside(found)[at]
  return found === email ? undefined : (found as Part | undefined)
}

/** Finds a part again after others have moved: the same object, not a copy. */
export function pathOf(email: Email, part: Part): Path | undefined {
  const look = (holder: Email | Part, path: Path): Path | undefined => {
    for (const [at, each] of inside(holder).entries()) {
      const here = [...path, at]
      const found = each === part ? here : look(each, here)
      if (found) return found
    }
  }
  return look(email, [])
}

/** Gives the holder at `path` other parts. Everything beside it stays the same object. */
export function changeInside(
  email: Email,
  path: Path,
  change: (parts: readonly Part[]) => readonly Part[]
): Email {
  const go = (holder: Email | Part, rest: Path): Email | Part => {
    const parts = inside(holder)
    if (!rest.length) return withInside(holder, change(parts))
    const [at, ...deeper] = rest
    return parts[at]
      ? withInside(holder, parts.with(at, go(parts[at], deeper) as Part))
      : holder
  }
  return go(email, path) as Email
}

export const parentOf = (path: Path): Path => path.slice(0, -1)

export const samePath = (a: Path | undefined, b: Path | undefined) =>
  a === b || (!!a && !!b && a.length === b.length && startsWith(a, b))

/** Whether `path` is `start`, or lies in it. */
export const startsWith = (path: Path, start: Path) =>
  start.every((at, level) => path[level] === at)

export const pathText = (path: Path) => path.join(".")

export const pathFrom = (text: string): Path =>
  text ? text.split(".").map(Number) : []
