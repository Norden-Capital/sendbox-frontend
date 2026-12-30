import type { Words, WordsPart } from "@/lib/email/model"

/** Writing and formatting, on the words of a text block and not on a page. */

export type Look = Omit<WordsPart, "text">

const toParts = (words: Words): WordsPart[] =>
  [words].flat().map((part) => (typeof part === "string" ? { text: part } : part))

const lookOf = ({ text, ...look }: WordsPart): Look => {
  void text
  return look
}

const lookKey = (part: WordsPart) =>
  JSON.stringify(Object.entries(lookOf(part)).sort(([a], [b]) => (a < b ? -1 : 1)))

/** Nothing empty, nothing twice, and plain words as plain text. */
function tidy(parts: readonly WordsPart[]): Words {
  const result: WordsPart[] = []
  for (const each of parts) {
    if (!each.text) continue
    const part = Object.fromEntries(
      Object.entries(each).filter(([, value]) => value !== undefined)
    ) as WordsPart
    const last = result.at(-1)
    if (last && lookKey(last) === lookKey(part)) {
      result[result.length - 1] = { ...last, text: last.text + part.text }
    } else result.push(part)
  }
  const words = result.map((part) =>
    Object.keys(part).length === 1 ? part.text : part
  )
  if (!words.length) return ""
  return words.length === 1 && typeof words[0] === "string" ? words[0] : words
}

export const plainText = (words: Words) =>
  toParts(words)
    .map(({ text }) => text)
    .join("")

/** The parts between two places, cut where the places are. */
function cut(parts: WordsPart[], from: number, to: number) {
  let at = 0
  const result: WordsPart[] = []
  for (const part of parts) {
    const text = part.text.slice(Math.max(from - at, 0), Math.max(to - at, 0))
    if (text) result.push({ ...part, text })
    at += part.text.length
  }
  return result
}

/**
 * Other text between two places. It looks like what it replaces, or like what is
 * in front of it, but writing behind a link doesn't make the link longer.
 */
export function replaceText(
  words: Words,
  from: number,
  to: number,
  text: string,
  look?: Look
): Words {
  const parts = toParts(words)
  const like =
    to > from
      ? cut(parts, from, to)[0]
      : (cut(parts, from - 1, from)[0] ?? cut(parts, 0, 1)[0])
  const next = cut(parts, to, to + 1)[0]
  const own = look ?? (like ? lookOf(like) : {})
  const endOfLink = to === from && !look && own.link && next?.link !== own.link
  if (endOfLink) delete own.link
  return tidy([...cut(parts, 0, from), { text, ...own }, ...cut(parts, to, Infinity)])
}

/** Another look between two places. undefined takes a part of it away. */
export function changeLook(words: Words, from: number, to: number, look: Look): Words {
  const parts = toParts(words)
  return tidy([
    ...cut(parts, 0, from),
    ...cut(parts, from, to).map((part) => ({ ...part, ...look })),
    ...cut(parts, to, Infinity),
  ])
}

/** Only the text, and its links if they are to stay. */
export function clearLook(words: Words, from: number, to: number): Words {
  const parts = toParts(words)
  return tidy([
    ...cut(parts, 0, from),
    ...cut(parts, from, to).map(({ text, link }) => ({ text, link })),
    ...cut(parts, to, Infinity),
  ])
}

/**
 * What everything between two places has in common, for the buttons above it. At
 * a single place, it is what writing there would look like.
 */
export function lookBetween(words: Words, from: number, to: number): Look {
  const parts = toParts(words)
  const some =
    to > from
      ? cut(parts, from, to)
      : [cut(parts, from - 1, from)[0] ?? cut(parts, 0, 1)[0]].filter(Boolean)
  if (!some.length) return {}
  const [first, ...rest] = some.map(lookOf)
  return Object.fromEntries(
    Object.entries(first).filter(([name, value]) =>
      rest.every((each) => each[name as keyof Look] === value)
    )
  )
}

/** From where to where the link goes that a place is in, or right behind. */
export function linkAround(words: Words, at: number) {
  let from = 0
  let found: { from: number; to: number; link: string } | undefined
  for (const { text, link } of toParts(words)) {
    const to = from + text.length
    // Several parts in a row can be one link, for example with bold words in it.
    if (link && found?.link === link && found.to === from) found.to = to
    else if (found && found.to >= at) break
    else found = link ? { from, to, link } : undefined
    from = to
  }
  return found && at >= found.from && at <= found.to
    ? { from: found.from, to: found.to }
    : undefined
}

/** Turns bold and the like on, or off if all of it is on already. */
export function toggleLook(
  words: Words,
  from: number,
  to: number,
  name: "bold" | "italic" | "underline" | "struck",
  /** Bold is the usual look in a bold heading, where it has to be said if it isn't. */
  usual = false
): Words {
  const on = lookBetween(words, from, to)[name] ?? usual
  const next = !on
  return changeLook(words, from, to, { [name]: next === usual ? undefined : next })
}

/** Only text and new lines, whatever program it comes from. Word has two kinds. */
export const cleanText = (text: string) =>
  text
    .replace(/\r\n?|[\u000b\u2028\u2029]/g, "\n")
    .replace(/[\u0000-\u0009\u000c-\u001f\u007f]/g, " ")

/**
 * Emails show several spaces in a row as one. So that they look like somebody has
 * written them, every second one becomes a space that stays.
 */
export function keepSpaces(added: string, before = "") {
  const kept = added.replace(/ {2}/g, " \u00a0")
  return before.endsWith(" ") && kept.startsWith(" ") ? `\u00a0${kept.slice(1)}` : kept
}

/** The one place where two texts differ, for writing that can only be read afterwards. */
export function difference(before: string, after: string) {
  const short = Math.min(before.length, after.length)
  let start = 0
  while (start < short && before[start] === after[start]) start++
  let end = 0
  while (
    end < short - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  ) {
    end++
  }
  return {
    from: start,
    to: before.length - end,
    text: after.slice(start, after.length - end),
  }
}
