import type { Block, Email, TextBlock } from "@/lib/email/model"

import { backgroundNear, isEmpty, type Movable, withoutUndefined } from "./change"
import { groundAt, isDark, mix } from "./colors"
import { makeSocialLook } from "./looks"
import { mostUsed, pageLook, textColorOn, usualColor } from "./pageLook"
import { isSection, levels, type Path } from "./parts"

type Kind = Pick<TextBlock, "size" | "bold" | "line" | "spacing">

const usualKinds: Record<TextBlock["level"] & string, Kind> = {
  heading1: { size: 36, bold: true },
  heading2: { size: 26, bold: true },
  heading3: { size: 19, bold: true },
}

const none: Kind = {
  size: undefined,
  bold: undefined,
  line: undefined,
  spacing: undefined,
}

/** How most titles or texts of a kind look in this email. */
export function kindLook(email: Email, level: TextBlock["level"]): Kind {
  const found = email.stripes
    .flatMap(({ structures }) => structures)
    .flatMap(({ containers }) => containers)
    .flatMap(({ blocks }) => blocks)
    .flatMap((block) => {
      if (block.type !== "text" || block.level !== level) return []
      const { size, bold, line, spacing } = block
      return [{ size, bold, line, spacing }]
    })
  return mostUsed(found) ?? { ...none, ...(level && usualKinds[level]) }
}

/**
 * A new block in the letters and colors of the email it comes into, so that it can
 * also be read on a dark ground. Nothing in it counts as changed by hand. Only
 * empty sections and blocks from the tools get here, never what is finished.
 */
export function likeTheRest(email: Email, part: Movable, to: Path): Movable {
  if (isSection(part)) {
    const background = isEmpty(part) && backgroundNear(email, to[0])
    return background
      ? { ...part, structures: part.structures.map((row) => ({ ...row, background })) }
      : part
  }
  const ground =
    (to.length === levels.section ? backgroundNear(email, to[0]) : undefined) ??
    groundAt(email, to)
  const { style = {} } = email
  const page = pageLook(email)
  const readable = isDark(ground) ? "#ffffff" : usualColor
  const words = textColorOn(email, ground) ?? readable
  // As long as the email says what is usual, a block that says nothing follows it.
  const follows = style.color && isDark(style.color) !== isDark(ground)
  const color = follows || words === usualColor ? undefined : words
  const font = style.font || page.font === "sans" ? undefined : page.font
  const letters = { ...(font && { font }), ...(color && { color }) }
  const block: Block = part
  switch (block.type) {
    case "text":
      return withoutUndefined({ ...block, ...kindLook(email, block.level), ...letters })
    case "menu":
      return { ...block, ...letters }
    case "button":
      return { ...block, ...(font && { font }), ...(style.button ? {} : page.button) }
    case "divider":
      return { ...block, color: mix(ground, words, 0.16) }
    case "social":
      return withoutUndefined({ ...block, ...makeSocialLook("circles", words) })
    default:
      return block
  }
}
