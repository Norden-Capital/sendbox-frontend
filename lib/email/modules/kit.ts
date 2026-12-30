import {
  type Block,
  type ButtonBlock,
  type Color,
  type Container,
  type Email,
  emailVersion,
  type ImageBlock,
  type MenuBlock,
  type SocialBlock,
  type Space,
  type Stripe,
  type Structure,
  type TextBlock,
} from "../model"

/** The families, each with its own look. */
export const emailStyles = [
  "Barebone",
  "Matte",
  "Protocol",
  "Arcane",
  "Studio",
] as const

export type EmailStyle = (typeof emailStyles)[number]

/** Full emails first, then the parts, in the order they stand in an email. */
export const readyMadeCategories = [
  "full",
  "header",
  "hero",
  "body",
  "cta",
  "products",
  "quote",
  "footer",
] as const

export type ReadyMadeCategory = (typeof readyMadeCategories)[number]

type Entry = {
  id: string
  name: string
  style: EmailStyle
  /** What it is for, in a few words */
  use: string
}

export type ReadyMadeEmail = Entry & { category: "full"; content: Email }

export type ReadyMadeSection = Entry & {
  category: Exclude<ReadyMadeCategory, "full">
  version: typeof emailVersion
  content: Stripe
}

export type ReadyMade = ReadyMadeEmail | ReadyMadeSection

/** Where the links lead until somebody puts in their own. */
export const link = "https://example.com"

/**
 * Saved emails point to these files: never delete or overwrite one. A changed
 * picture gets a new name.
 */
export const picture = (name: string) => `/email/modules/${name}`

/* Short ways to write the parts down. What comes out is plain data. */

export const email = (background: Color, stripes: Stripe[]): Email => ({
  version: emailVersion,
  background,
  stripes,
})

export const stripe = (
  structures: Structure[],
  more: Omit<Stripe, "type" | "structures"> = {}
): Stripe => ({ type: "stripe", ...more, structures })

/** The same with another space above and below, for a part that stands alone. */
export function spaced(part: Stripe, top: number, bottom: number): Stripe {
  const structures = part.structures.map((each, at) => {
    const all = sides(each.padding ?? [0, 30])
    if (at === 0) all[0] = top
    if (at === part.structures.length - 1) all[2] = bottom
    return { ...each, padding: all }
  })
  return { ...part, structures }
}

function sides(space: Space): [number, number, number, number] {
  if (typeof space === "number") return [space, space, space, space]
  const [top, right, bottom = top, left = right] = space
  return [top, right, bottom, left]
}

export const row = (
  containers: Container[],
  more: Omit<Structure, "type" | "containers"> = {}
): Structure => ({ type: "structure", ...more, containers })

export const column = (
  blocks: Block[],
  more: Omit<Container, "type" | "blocks"> = {}
): Container => ({ type: "container", ...more, blocks })

export const text = (
  words: TextBlock["text"],
  more: Omit<TextBlock, "type" | "text"> = {}
): TextBlock => ({ type: "text", text: words, ...more })

export const image = (
  name: string,
  alt: string,
  more: Omit<ImageBlock, "type" | "src" | "alt"> = {}
): ImageBlock => ({ type: "image", src: picture(name), alt, ...more })

export const button = (
  words: string,
  more: Omit<ButtonBlock, "type" | "text" | "link"> = {}
): ButtonBlock => ({ type: "button", text: words, link, ...more })

export const space = (height: number): Block => ({ type: "spacer", height })

export const line = (color: Color): Block => ({ type: "divider", color })

export const menu = (
  words: string[],
  more: Omit<MenuBlock, "type" | "items"> = {}
): MenuBlock => ({
  type: "menu",
  items: words.map((each) => ({ text: each, link })),
  ...more,
})

export const social = (
  more: Omit<SocialBlock, "type" | "networks"> = {}
): SocialBlock => ({
  type: "social",
  look: "plain",
  size: 20,
  networks: [
    { network: "x", link },
    { network: "linkedin", link },
    { network: "youtube", link },
    { network: "instagram", link },
  ],
  ...more,
})

export const address = "123 Market Street, Floor 1\nYour City, 94102"
