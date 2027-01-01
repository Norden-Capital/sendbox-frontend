import type { Block, Email, EmailStyle } from "@/lib/email/model"

import { withoutUndefined } from "./change"
import { groundAt } from "./colors"
import { shownLook } from "./looks"
import type { Section } from "./parts"
import { plainText } from "./words"

/**
 * A section to keep for later. It takes along what the whole email says about
 * letters and colors, so that it looks the same wherever it is used.
 */
export function sectionToKeep(email: Email, at: number): Section {
  const section = email.stripes[at]
  return {
    ...section,
    structures: section.structures.map((row, r) => ({
      ...row,
      ...(!section.background &&
        !row.background && { background: groundAt(email, [at, r, 0]) }),
      containers: row.containers.map((column) => ({
        ...column,
        blocks: column.blocks.map((block) => withStyle(block, email.style ?? {})),
      })),
    })),
  }
}

function withStyle(block: Block, style: EmailStyle): Block {
  if (block.type === "text") {
    const { font = style.font, color = style.color } = block
    const { linkColor = style.linkColor } = block
    return withoutUndefined({ ...block, font, color, linkColor })
  }
  if (block.type === "menu") {
    const { font = style.font, color = style.color } = block
    return withoutUndefined({ ...block, font, color })
  }
  if (block.type === "button") {
    const look = shownLook(block, style)
    const { font = style.font } = block
    return withoutUndefined({ ...block, color: style.color, ...look, font })
  }
  return block
}

/**
 * A kept section for its small picture, which is that of a computer. What is only
 * on phones would leave it empty, so it is there too if there is nothing else.
 */
export function sectionToShow(section: Section): Section {
  const all = section.structures
    .flatMap(({ containers }) => containers)
    .flatMap(({ blocks }) => blocks)
  const onPhone = ({ showOn }: Section | Block) => showOn === "phone"
  if (!onPhone(section) && !all.every(onPhone)) return section
  return {
    ...section,
    showOn: undefined,
    structures: section.structures.map((row) => ({
      ...row,
      containers: row.containers.map((column) => ({
        ...column,
        blocks: column.blocks.map((block) => ({ ...block, showOn: undefined })),
      })),
    })),
  }
}

const longestStart = 40

/** Its first words: a name to begin with. Nothing if there are none. */
export function firstWords({ structures }: Section) {
  const first = firstLine(
    structures.flatMap(({ containers }) => containers).flatMap(({ blocks }) => blocks)
  )
  if (first.length <= longestStart) return first
  // Not in the middle of a word
  const end = first.lastIndexOf(" ", longestStart)
  return first.slice(0, end > 0 ? end : longestStart)
}

/** The first line with words in it, whole */
export function firstLine(blocks: readonly Block[]) {
  const lines = blocks.flatMap((block) =>
    block.type === "text"
      ? plainText(block.text).split("\n")
      : block.type === "button"
        ? [block.text]
        : []
  )
  return lines.map((line) => line.replace(/\s+/g, " ").trim()).find(Boolean) ?? ""
}
