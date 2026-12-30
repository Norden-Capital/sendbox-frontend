import type {
  Block,
  ButtonBlock,
  ButtonLook,
  Color,
  Email,
  EmailStyle,
  Font,
  MenuBlock,
  TextBlock,
} from "@/lib/email/model"

import { changeEmail, withoutUndefined } from "./change"
import { groundAt, isDark, lightness, mix } from "./colors"
import {
  type ButtonLookName,
  changeLookTo,
  colorOfLook,
  insideFor,
  lookOf,
  sameLook,
  shownLook,
  usualButton,
  wholeLook,
  withColor,
} from "./looks"
import type { Path } from "./parts"

/**
 * The look of the whole email. A change goes to every block, except for what
 * somebody has changed there by hand: that is what `byHand` keeps.
 *
 * While somebody tries out colors, everything is counted from the email as it was
 * at the beginning (`start`). Otherwise what is paler would get lost on the way.
 */

type Marked = { byHand?: readonly string[] }

export const isByHand = (block: Marked, name: string) => !!block.byHand?.includes(name)

/** For a setting that somebody changes at one block */
export function markByHand<Name extends string>(
  { byHand = [] }: { byHand?: readonly Name[] },
  name: Name
) {
  return byHand.includes(name) ? byHand : [...byHand, name]
}

/** For one that follows the email again */
export function unmarkByHand<Name extends string>(
  { byHand = [] }: { byHand?: readonly Name[] },
  name: Name
) {
  const rest = byHand.filter((each) => each !== name)
  return rest.length ? rest : undefined
}

type Lettered = TextBlock | MenuBlock | ButtonBlock

const isLettered = (block: Block): block is Block & Lettered =>
  block.type === "text" || block.type === "menu" || block.type === "button"

function eachBlock(email: Email, visit: (block: Block, path: Path) => void) {
  email.stripes.forEach((stripe, s) =>
    stripe.structures.forEach((row, r) =>
      row.containers.forEach((column, c) =>
        column.blocks.forEach((block, b) => visit(block, [s, r, c, b]))
      )
    )
  )
}

/** What doesn't change stays the same object, so that it isn't drawn again. */
function changeBlocks(
  email: Email,
  change: (block: Block, path: Path) => object | undefined
): Email {
  const each = <Part>(
    parts: readonly Part[],
    next: (part: Part, at: number) => Part
  ) => {
    const changed = parts.map(next)
    return changed.every((part, at) => part === parts[at]) ? parts : changed
  }
  const stripes = each(email.stripes, (stripe, s) => {
    const structures = each(stripe.structures, (row, r) => {
      const containers = each(row.containers, (column, c) => {
        const blocks = each(column.blocks, (block, b) => {
          const settings = change(block, [s, r, c, b])
          return settings ? withoutUndefined({ ...block, ...settings }) : block
        })
        return blocks === column.blocks ? column : { ...column, blocks: [...blocks] }
      })
      return containers === row.containers
        ? row
        : { ...row, containers: [...containers] }
    })
    return structures === stripe.structures
      ? stripe
      : { ...stripe, structures: [...structures] }
  })
  return stripes === email.stripes ? email : { ...email, stripes: [...stripes] }
}

const withStyle = (email: Email, style: EmailStyle) =>
  changeEmail(email, { style: { ...email.style, ...style } })

/** The value that comes most often, or the first one of those. */
export function mostUsed<Value>(values: readonly Value[]): Value | undefined {
  const counts = new Map<string, { value: Value; count: number }>()
  for (const value of values) {
    const key = JSON.stringify(value)
    const found = counts.get(key)
    if (found) found.count++
    else counts.set(key, { value, count: 1 })
  }
  let best: { value: Value; count: number } | undefined
  for (const each of counts.values()) if (!best || each.count > best.count) best = each
  return best?.value
}

export const usualColor: Color = "#222222"

type Seen = { color: Color; ground: Color }

const contrast = ({ color, ground }: Seen) =>
  Math.abs(lightness(color) - lightness(ground))

/** The main color of texts on a ground like this one: the strongest that is used there. */
export function textColorOn(email: Email, ground: Color): Color | undefined {
  const seen: Seen[] = []
  eachBlock(email, (block, path) => {
    if (block.type !== "text" || isByHand(block, "color")) return
    const here = groundAt(email, path)
    if (isDark(here) !== isDark(ground)) return
    seen.push({ color: block.color ?? email.style?.color ?? usualColor, ground: here })
  })
  return seen.reduce<Seen | undefined>(
    (best, each) => (!best || contrast(each) > contrast(best) ? each : best),
    undefined
  )?.color
}

/** The ground that most texts stand on */
function mainGround(email: Email): Color {
  const grounds: Color[] = []
  eachBlock(email, (block, path) => {
    if (block.type === "text") grounds.push(groundAt(email, path))
  })
  const dark = grounds.filter(isDark)
  const most =
    dark.length * 2 > grounds.length ? dark : grounds.filter((each) => !isDark(each))
  return mostUsed(most) ?? email.background
}

/** What the email looks like as a whole. Emails that don't say it are asked. */
export function pageLook(email: Email) {
  const { style = {} } = email
  const usedFont = () => {
    const fonts: Font[] = []
    eachBlock(email, (block) => {
      if (block.type === "text") fonts.push(block.font ?? "sans")
    })
    return mostUsed(fonts) ?? "sans"
  }
  const usedButton = () => {
    const looks: ButtonLook[] = []
    eachBlock(email, (block) => {
      if (block.type === "button" && !isByHand(block, "look")) looks.push(lookOf(block))
    })
    return mostUsed(looks.filter((look) => Object.keys(look).length)) ?? usualButton
  }
  const color = style.color ?? textColorOn(email, mainGround(email)) ?? usualColor
  return {
    font: style.font ?? usedFont(),
    color,
    linkColor: style.linkColor ?? color,
    button: style.button ?? usedButton(),
  }
}

export const setPageFont = (email: Email, font: Font) =>
  withStyle(
    changeBlocks(email, (block) =>
      isLettered(block) && block.font && !isByHand(block, "font")
        ? { font: undefined }
        : undefined
    ),
    { font }
  )

/** Nearly as strong as the main color is the main color. */
const strong = 0.93

/**
 * All texts and menus. What is paler than the rest stays so, and what stands on
 * the opposite, such as a light card in a dark email, keeps its color.
 */
export function setPageColor(email: Email, start: Email, color: Color): Email {
  const main = pageLook(start).color
  const usual = start.style?.color ?? usualColor
  const page = mainGround(start)
  const before = blocksOf(start)
  return withStyle(
    changeBlocks(email, (_, path) => {
      const block = before.get(path.join())
      if (block?.type !== "text" && block?.type !== "menu") return
      if (isByHand(block, "color")) return
      const ground = groundAt(start, path)
      const own = block.color ?? usual
      if (isDark(ground) !== isDark(page)) return { color: own }
      const part =
        contrast({ color: own, ground }) / (contrast({ color: main, ground }) || 1)
      return { color: part >= strong ? undefined : mix(ground, color, part) }
    }),
    { color }
  )
}

export function setPageLinkColor(email: Email, start: Email, color: Color): Email {
  const page = mainGround(start)
  const before = blocksOf(start)
  return withStyle(
    changeBlocks(email, (_, path) => {
      const block = before.get(path.join())
      if (block?.type !== "text" || isByHand(block, "linkColor")) return
      if (isDark(groundAt(start, path)) === isDark(page)) {
        return block.linkColor && { linkColor: undefined }
      }
      const own =
        block.linkColor ?? start.style?.linkColor ?? block.color ?? start.style?.color
      return { linkColor: own ?? usualColor }
    }),
    { linkColor: color }
  )
}

/** Another shape for every button, each with its own colors. */
export function setPageButtonLook(email: Email, name: ButtonLookName): Email {
  const button = changeLookTo(name, pageLook(email).button, mainGround(email))
  return setButtons(email, email, button, (look, path) =>
    changeLookTo(name, look, groundAt(email, path))
  )
}

/** For buttons in the color of most of them. Others, such as pale ones, stay. */
export function setPageButtonColor(
  email: Email,
  start: Email,
  color: Color,
  of: "shape" | "words"
): Email {
  const { button } = pageLook(start)
  const old = (look: ButtonLook) => (of === "shape" ? colorOfLook(look) : look.color)
  const next = (look: ButtonLook) =>
    of === "shape" ? withColor(look, color) : { ...look, color }
  return setButtons(email, start, next(button), (look) =>
    old(look) === old(button) ? next(look) : look
  )
}

function setButtons(
  email: Email,
  start: Email,
  button: ButtonLook,
  change: (look: ButtonLook, path: Path) => ButtonLook
) {
  const before = blocksOf(start)
  return withStyle(
    changeBlocks(email, (_, path) => {
      const block = before.get(path.join())
      if (block?.type !== "button" || isByHand(block, "look")) return
      const look = change(shownLook(block, start.style), path)
      return {
        ...wholeLook(sameLook(look, button) ? {} : look),
        inside: insideFor(look, block.inside),
      }
    }),
    { button }
  )
}

function blocksOf(email: Email) {
  const blocks = new Map<string, Block>()
  eachBlock(email, (block, path) => void blocks.set(path.join(), block))
  return blocks
}

/** "Back to normal": what a block says when it follows the email again. */
export function followPage(email: Email, name: "font"): { font?: Font }
export function followPage(email: Email, name: "color"): { color?: Color }
export function followPage(email: Email, name: "linkColor"): { linkColor?: Color }
export function followPage(email: Email, name: "look"): ButtonLook
export function followPage(
  email: Email,
  name: "font" | "color" | "linkColor" | "look"
): object {
  const { style = {} } = email
  const page = pageLook(email)
  if (name === "font")
    return { font: style.font || page.font === "sans" ? undefined : page.font }
  if (name === "color") return { color: style.color ? undefined : page.color }
  if (name === "linkColor") return { linkColor: undefined }
  return wholeLook(style.button ? {} : page.button)
}
