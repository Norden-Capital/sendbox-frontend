/**
 * What an email is made of: stripe > structure > container > blocks. The
 * editor, saving and sending all use this. Explained in notes/email-model.md.
 * Whoever changes what is already here raises the version, and adds a step that
 * turns the version before into the new one.
 */
export const emailVersion = 1

/** How wide the content of an email is on a computer, in px. */
export const emailWidth = 600

export type Email = {
  version: typeof emailVersion
  /** Behind everything */
  background: Color
  style?: EmailStyle
  stripes: Stripe[]
}

/** The look of the whole email: what a block doesn't say itself comes from here. */
export type EmailStyle = {
  font?: Font
  /** Of texts */
  color?: Color
  linkColor?: Color
  /** Only for buttons without a look of their own: see ButtonLook. */
  button?: ButtonLook
}

/** #rrggbb: some email programs understand nothing else. */
export type Color = `#${string}`

/** In px: all sides, [top and bottom, left and right], or [top, right, bottom, left]. */
export type Space =
  | number
  | readonly [number, number]
  | readonly [number, number, number, number]

type Box = {
  background?: Color
  padding?: Space
  /** Outlook on Windows shows square corners. */
  radius?: number
  border?: { width: number; color: Color }
}

/** Only on computers or only on phones. Without it, on both. */
type Shown = { showOn?: "computer" | "phone" }

/** From one edge of the window to the other. */
export type Stripe = Shown & {
  type: "stripe"
  background?: Color
  /** Above and below */
  padding?: number
  structures: Structure[]
}

/** One row of the content, with 1 to 4 containers beside each other. */
export type Structure = Box & {
  type: "structure"
  containers: Container[]
  /** Between the containers */
  gap?: number
  align?: "top" | "middle"
  /** On phones: below each other (usual), or still beside each other. */
  onPhone?: "stack" | "keep"
}

/** One column. */
export type Container = Box & {
  type: "container"
  /** Its part of the row: 2 is twice as wide as 1. */
  share?: number
  blocks: Block[]
}

/**
 * `byHand` names what somebody has changed at this one block, so that a change of
 * the whole email leaves it alone. The editor needs it. It is never in the HTML.
 */
export type Block = Shown &
  (
    | ImageBlock
    | TextBlock
    | VideoBlock
    | ButtonBlock
    | SpacerBlock
    | DividerBlock
    | SocialBlock
    | MenuBlock
    | HtmlBlock
  )

type Align = "left" | "center" | "right"

/** Space around a block inside its container. */
type Placed = { padding?: Space; align?: Align }

/** All letters of an email come from these. Every computer has them. */
export type Font = "sans" | "serif" | "mono"

type Letters = {
  font?: Font
  size?: number
  color?: Color
  bold?: boolean
  /** Between the letters, in px */
  spacing?: number
}

export type ImageBlock = Placed & {
  type: "image"
  /** https://… or a file of ours, from /email/ or /files/ on */
  src: string
  /** What is in the picture, for when it can't be seen. Empty for decoration. */
  alt: string
  /** In px. Without it, as wide as the container. */
  width?: number
  link?: string
  radius?: number
}

/** The picture of a video, with a play sign already in it: Outlook can't lay one over. */
export type VideoBlock = Placed & {
  type: "video"
  /** Where the video plays */
  link: string
  src: string
  alt: string
  width?: number
  radius?: number
}

export type TextBlock = Placed &
  Letters & {
    type: "text"
    /** What it is, not how it looks. A paragraph without it. */
    level?: "heading1" | "heading2" | "heading3"
    text: Words
    /** Height of a line, as a multiple of the size */
    line?: number
    /** Of its links. Without it, the one of the email, or the color of the text. */
    linkColor?: Color
    byHand?: readonly ("font" | "color" | "linkColor")[]
  }

/** Plain words, or parts with a look of their own. A line break is \n. */
export type Words = string | readonly (string | WordsPart)[]

export type WordsPart = {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  struck?: boolean
  color?: Color
  size?: number
  link?: string
}

/**
 * How a button looks. As soon as it says one of these itself, it takes none from
 * the style of the email: otherwise nobody could say "no background".
 */
export type ButtonLook = {
  background?: Color
  color?: Color
  border?: { width: number; color: Color }
  /** A harder edge below */
  edge?: { width: number; color: Color }
  radius?: number
  underline?: boolean
}

export type ButtonBlock = Placed &
  Letters &
  ButtonLook & {
    type: "button"
    text: string
    link: string
    /** Inside the button */
    inside?: readonly [number, number]
    /** As wide as the container */
    wide?: boolean
    byHand?: readonly ("font" | "look")[]
  }

export type SpacerBlock = { type: "spacer"; height: number }

export type DividerBlock = Placed & {
  type: "divider"
  color: Color
  thickness?: number
  /** In px. Without it, as wide as the container. */
  width?: number
}

export type SocialNetwork =
  | "facebook"
  | "instagram"
  | "linkedin"
  | "tiktok"
  | "x"
  | "youtube"

export type SocialBlock = Placed & {
  type: "social"
  networks: { network: SocialNetwork; link: string }[]
  /** Of the signs */
  color?: Color
  /** Of the shapes behind them, or of their edges */
  background?: Color
  /** Each network in its own color, instead of these two */
  ownColors?: boolean
  /** A circle without it */
  shape?: "circle" | "rounded" | "square"
  /** On a full shape without it, inside an outline, or only the signs */
  look?: "full" | "outline" | "plain"
  /** How high each one is, in px */
  size?: number
}

export type MenuBlock = Placed &
  Letters & {
    type: "menu"
    items: { text: string; link: string }[]
    /** Between two items */
    gap?: number
    byHand?: readonly ("font" | "color")[]
  }

/** Somebody's own HTML. Only harmless tags get through: see html.ts. */
export type HtmlBlock = Placed & { type: "html"; html: string }

/** A piece to build emails with, saved or ready-made. */
export type Module = {
  version: typeof emailVersion
  id: string
  name: string
  content: Stripe | Structure | Container
}
