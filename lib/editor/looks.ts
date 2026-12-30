import type {
  ButtonBlock,
  ButtonLook,
  Color,
  Email,
  SocialBlock,
} from "@/lib/email/model"

import { mix, wordsOn } from "./colors"

/**
 * Ready looks for buttons and social links. Only backgrounds, borders and lines,
 * so that all of them hold in Outlook.
 */

export const buttonLooks = [
  "round",
  "soft",
  "square",
  "light",
  "roundOutline",
  "outline",
  "edge",
  "underlined",
] as const
export type ButtonLookName = (typeof buttonLooks)[number]

/** What a button looks like in an email that says nothing about it. */
export const usualButton: ButtonLook = {
  background: "#222222",
  color: "#ffffff",
  radius: 6,
}

const fields = ["background", "color", "border", "edge", "radius", "underline"] as const

export const lookOf = (button: ButtonLook): ButtonLook =>
  Object.fromEntries(
    fields.flatMap((name) => (button[name] === undefined ? [] : [[name, button[name]]]))
  )

/** All six, so that nothing of the look before is left. */
export const wholeLook = (look: ButtonLook) =>
  Object.fromEntries(fields.map((name) => [name, look[name]])) as ButtonLook

export const sameLook = (one: ButtonLook, other: ButtonLook) =>
  fields.every(
    (name) => JSON.stringify(one[name] ?? null) === JSON.stringify(other[name] ?? null)
  )

/** The look that a button has in the end, its own or the one of the email. */
export function shownLook(button: ButtonLook, style: Email["style"]): ButtonLook {
  const own = lookOf(button)
  return Object.keys(own).length ? own : (style?.button ?? {})
}

/** Round from here on, in px */
const round = 20

export function nameOfLook(look: ButtonLook): ButtonLookName {
  if (look.background) {
    if (isLight(look)) return "light"
    if (!look.radius) return "square"
    return look.radius >= round ? "round" : "soft"
  }
  if (look.border) {
    if (look.edge) return "edge"
    return (look.radius ?? 0) >= round ? "roundOutline" : "outline"
  }
  return "underlined"
}

/** How much of its color the light look has */
const lightPart = 0.12

/** Its background is a trace of the color of its words. */
const isLight = ({ background, color }: ButtonLook) =>
  !!background &&
  !!color &&
  ["#ffffff", "#000000"].some(
    (ground) => mix(ground as Color, color, lightPart) === background
  )

/** The strong one of its colors: what the others are made from. */
export const strongColor = (look: ButtonLook): Color =>
  (isLight(look) ? undefined : (look.background ?? look.border?.color)) ??
  look.color ??
  "#222222"

/** What "Color" stands for: the background, or the line around it. */
export const colorOfLook = (look: ButtonLook): Color =>
  look.background ?? look.border?.color ?? look.color ?? "#222222"

/** Underlined, there is nothing but its words. */
export const hasOnlyWords = (look: ButtonLook) => !look.background && !look.border

export function withColor(look: ButtonLook, color: Color): ButtonLook {
  if (look.background) {
    // Words that nobody could read any more go along.
    return { ...look, background: color, color: look.color ?? wordsOn(color) }
  }
  if (!look.border) return { ...look, color }
  const { border, edge } = look
  const words = look.color === border.color ? color : look.color
  return {
    ...look,
    color: words,
    border: { ...border, color },
    ...(edge && { edge: { ...edge, color } }),
  }
}

export function makeLook(
  name: ButtonLookName,
  color: Color,
  words: Color,
  ground: Color
): ButtonLook {
  const full = { background: color, color: words }
  const line = { color, border: { width: 2, color } }
  const white = wordsOn(ground) === "#ffffff" ? "#000000" : "#ffffff"
  return {
    round: { ...full, radius: 99 },
    soft: { ...full, radius: 6 },
    square: full,
    light: { background: mix(white, color, lightPart), color, radius: 6 },
    roundOutline: { ...line, radius: 99 },
    outline: line,
    edge: { ...line, edge: { width: 6, color } },
    underlined: { color, underline: true },
  }[name]
}

/** Another look for a button that looks like `now`, with its colors. */
export function changeLookTo(name: ButtonLookName, now: ButtonLook, ground: Color) {
  const color = strongColor(now)
  const filled = !!now.background && !isLight(now)
  return makeLook(
    name,
    color,
    filled ? (now.color ?? wordsOn(color)) : wordsOn(color),
    ground
  )
}

type Inside = ButtonBlock["inside"]

/** Words with only a line below don't stand inside of anything. */
const noShape = [4, 0] as const

/** The space inside that goes with a look, if it has to be another one. */
export function insideFor(look: ButtonLook, inside: Inside): Inside {
  if (hasOnlyWords(look)) return noShape
  return inside?.[1] === 0 ? undefined : inside
}

/** S, M and L */
export const buttonSizes = [
  { size: 13, inside: [9, 18] },
  { size: 15, inside: [13, 26] },
  { size: 18, inside: [17, 34] },
] as const

export function sizeOfButton({ inside = [13, 26], size = 15 }: ButtonBlock) {
  return buttonSizes.findIndex(
    (each) => each.size === size && (inside[1] === 0 || each.inside[0] === inside[0])
  )
}

/* ---------- Social links ---------- */

export const socialLooks = [
  "circles",
  "rounded",
  "ownColors",
  "outline",
  "squareOutline",
  "signs",
] as const
export type SocialLookName = (typeof socialLooks)[number]

type SocialLook = Pick<
  SocialBlock,
  "look" | "shape" | "ownColors" | "color" | "background"
>

export function nameOfSocialLook({
  look,
  shape,
  ownColors,
}: SocialLook): SocialLookName {
  if (look === "plain") return "signs"
  if (look === "outline") return shape === "square" ? "squareOutline" : "outline"
  if (ownColors) return "ownColors"
  return shape && shape !== "circle" ? "rounded" : "circles"
}

/** The shapes, or the signs if they stand alone */
export const colorOfSocial = ({ look, color, background }: SocialLook): Color =>
  look === "plain" ? (color ?? "#222222") : (background ?? "#222222")

export function makeSocialLook(name: SocialLookName, color: Color): SocialLook {
  const none = {
    look: undefined,
    shape: undefined,
    ownColors: undefined,
    color: undefined,
    background: undefined,
  }
  const full = { ...none, background: color, color: wordsOn(color) }
  const outline = { ...none, look: "outline", background: color, color } as const
  return {
    circles: full,
    rounded: { ...full, shape: "rounded" as const },
    ownColors: { ...full, ownColors: true },
    outline,
    squareOutline: { ...outline, shape: "square" as const },
    signs: { ...none, look: "plain" as const, color },
  }[name]
}

export const socialSizes = [28, 34, 44] as const
