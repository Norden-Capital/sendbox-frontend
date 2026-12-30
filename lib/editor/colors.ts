import type { Color, Email } from "@/lib/email/model"

import { inside, type Path } from "./parts"

type Three = [number, number, number]

const toThree = (color: Color) =>
  [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)) as Three

const toColor = (three: readonly number[]): Color =>
  `#${three
    .map((each) =>
      Math.round(Math.min(Math.max(each, 0), 255))
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`

/** `part` of the way from one color to another */
export function mix(from: Color, to: Color, part: number): Color {
  const [a, b] = [toThree(from), toThree(to)]
  return toColor(a.map((each, at) => each + (b[at] - each) * part))
}

/** From 0 for black to 100 for white, in steps that look the same to people. */
export function lightness(color: Color) {
  const [red, green, blue] = toThree(color).map((each) => {
    const part = each / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  const light = 0.2126 * red + 0.7152 * green + 0.0722 * blue
  return light <= 0.008856 ? light * 903.3 : 116 * Math.cbrt(light) - 16
}

export const isDark = (color: Color) => lightness(color) < 55

/** What can be read on a color */
export const wordsOn = (color: Color): Color => (isDark(color) ? "#ffffff" : "#161515")

/** A color as somebody types it, also short or without the #. */
export function typedColor(typed: string): Color | undefined {
  const text = typed.trim().replace(/^#/, "").toLowerCase()
  if (/^[\da-f]{6}$/.test(text)) return `#${text}`
  if (/^[\da-f]{3}$/.test(text)) return `#${text.replace(/./g, "$&$&")}`
}

/** Hue from 0 to 360, the other two from 0 to 1 */
export type Hsv = { hue: number; full: number; bright: number }

export function toHsv(color: Color): Hsv {
  const [red, green, blue] = toThree(color).map((each) => each / 255)
  const most = Math.max(red, green, blue)
  const range = most - Math.min(red, green, blue)
  const turn = !range
    ? 0
    : most === red
      ? ((green - blue) / range + 6) % 6
      : most === green
        ? (blue - red) / range + 2
        : (red - green) / range + 4
  return { hue: turn * 60, full: most && range / most, bright: most }
}

export const fromHsv = ({ hue, full, bright }: Hsv): Color =>
  toColor(
    [5, 3, 1].map((n) => {
      const k = (n + hue / 60) % 6
      return 255 * bright * (1 - full * Math.max(0, Math.min(k, 4 - k, 1)))
    })
  )

/** The colors of an email, those used most first. */
export function colorsIn(email: Email, most: number): Color[] {
  const counts = new Map<Color, number>()
  const look = (value: unknown) => {
    if (typeof value === "string") {
      if (!/^#[\da-f]{6}$/i.test(value)) return
      const color = value.toLowerCase() as Color
      counts.set(color, (counts.get(color) ?? 0) + 1)
    } else if (value && typeof value === "object") Object.values(value).forEach(look)
  }
  look(email)
  return [...counts]
    .sort(([, a], [, b]) => b - a)
    .slice(0, most)
    .map(([color]) => color)
}

/** The color that a part stands on */
export function groundAt(email: Email, path: Path): Color {
  let ground = email.background
  let holder: Parameters<typeof inside>[0] | undefined = email
  for (const at of path.slice(0, -1)) {
    holder = holder && inside(holder)[at]
    if (holder && "background" in holder && holder.background) {
      ground = holder.background
    }
  }
  return ground
}
