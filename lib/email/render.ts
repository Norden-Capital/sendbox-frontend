import { harmlessHtml } from "./html"
import {
  type Block,
  type ButtonBlock,
  type ButtonLook,
  type Container,
  type Email,
  type EmailStyle,
  emailWidth,
  type Font,
  type MenuBlock,
  type SocialBlock,
  type SocialNetwork,
  type Space,
  type Stripe,
  type Structure,
  type TextBlock,
  type Words,
} from "./model"
import { escapeHtml, px, safeColor, safeLink, safePicture } from "./safe"

type Options = {
  /** The address of SENDBOX, for our own pictures. Nothing for a preview in it. */
  origin?: string
  /** For the browser's tab, and for screen readers */
  title?: string
  /**
   * Only for the editor: every part says where it is, as data-part="0.1". It is
   * the one difference to the HTML that is sent.
   */
  marks?: boolean
  /** Also for the editor: sections to leave empty, as it has them already. */
  skip?: readonly boolean[]
}

/** What every part needs to know about the whole. */
type Context = { origin: string; marks?: boolean; style: EmailStyle }

/**
 * Turns an email into the HTML that is sent, and that every preview shows.
 * Tables and styles on each tag, because Outlook on Windows draws with Word and
 * some programs drop <style>. There, columns still go below each other when
 * they don't fit. The parts between [if mso] are for Outlook alone.
 */
export function renderEmail(email: Email, options: Options = {}) {
  const context: Context = {
    origin: options.origin ?? "",
    marks: options.marks,
    style: email.style ?? {},
  }
  const background = safeColor(email.background) ?? "#ffffff"
  const { stripes } = email
  const stripe = (each: Stripe, at: number) =>
    options.skip?.[at]
      ? "<tr><td></td></tr>"
      : row(
          renderStripe(each, [at], context, stripesBelow(stripes, at)),
          each.showOn
        )
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no,url=no">
<title>${escapeHtml(options.title ?? "")}</title>
<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><style>table{border-collapse:collapse}td,p,a{font-family:Arial,sans-serif}</style><![endif]-->
<style>${phoneStyles}</style>
</head>
<body style="margin:0;padding:0;background-color:${background};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%">
${table(`bgcolor="${background}"`, `background-color:${background}`, stripes.map(stripe).join("\n"))}
</body>
</html>`
}

/**
 * Columns fill the width there, .d is only for computers and .p only for phones.
 * The rest also works without this.
 */
const phoneStyles = `@media only screen and (max-width:${emailWidth}px){.c{display:block!important;width:100%!important;max-width:100%!important;padding-left:0!important;padding-right:0!important}.n{padding-top:20px!important}.s{padding-left:20px!important;padding-right:20px!important}.i{max-width:100%!important;height:auto!important}.d{display:none!important}.p{display:table-row!important}}`

/** Where a part is: which stripe, which structure in it, and so on. */
type Path = readonly number[]

const mark = (path: Path, { marks }: Context) =>
  marks ? ` data-part="${path.join(".")}"` : ""

/**
 * What can come right below a stripe. More than one, if the next is only for
 * computers or only for phones.
 */
export function stripesBelow(stripes: readonly Stripe[], at: number) {
  const below = stripes.slice(at + 1)
  const always = below.findIndex((each) => !each.showOn)
  return always < 0 ? below : below.slice(0, always + 1)
}

/** How far a colored row goes on under the next. It is enough for the small phones on the cards too. */
const reach = 5

/**
 * On many screens a row ends in the middle of a pixel, and what is behind the
 * email shines through between two rows as a thin line. So a colored row goes on
 * under the next one, but only as far as that surely covers it.
 */
const under = (color: string | undefined, covered: number) =>
  color && covered > 0 ? `0 ${Math.min(covered, reach)}px 0 ${color}` : undefined

/** The least of all that can come next */
const least = (heights: number[]) => (heights.length ? Math.min(...heights) : 0)

/** What a row has that doesn't say it itself, in px */
export const usualRowPadding: Space = [0, 30]
export const usualGap = 20

/** Round corners would show what is under them. */
const fullColor = ({ radius, background }: Structure) =>
  radius ? undefined : safeColor(background)

/** The height that a row has in any case, as far as it matters here. */
function leastHeight({ containers, padding = usualRowPadding }: Structure) {
  const [top, , bottom] = sides(padding)
  const blocks = containers
    .flatMap((each) => each.blocks)
    .filter((each) => !each.showOn)
  const isThin = blocks.every(({ type }) => type === "divider" || type === "spacer")
  return top + bottom + (blocks.length ? (isThin ? 1 : reach) : 0)
}

/** How far down rows cover what is under them, up to the first without a color. */
function coveredBy(rows: readonly Structure[], after: number) {
  let height = 0
  for (const row of rows) {
    if (!fullColor(row)) return height
    height += leastHeight(row)
  }
  return height + after
}

const heightOfStripe = ({ padding, structures }: Stripe) =>
  structures.reduce((sum, each) => sum + leastHeight(each), 2 * px(padding))

/** How far down a stripe covers the 600px in its middle */
const coveredByStripe = (stripe: Stripe) =>
  safeColor(stripe.background)
    ? heightOfStripe(stripe)
    : px(stripe.padding)
      ? 0
      : coveredBy(stripe.structures, 0)

function renderStripe(
  stripe: Stripe,
  path: Path,
  context: Context,
  below: readonly Stripe[]
) {
  const { structures } = stripe
  const color = safeColor(stripe.background)
  const padding = px(stripe.padding)
  const after = padding ? 0 : least(below.map(coveredByStripe))
  return `<td${mark(path, context)} align="center"${bgcolor(color)} style="${style({
    "background-color": color,
    padding: `${padding}px 0`,
    "box-shadow": under(
      color,
      least(
        below.map((each) =>
          safeColor(each.background) ? heightOfStripe(each) : 0
        )
      )
    ),
  })}">
${onlyOutlook(`<table role="presentation" width="${emailWidth}" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td>`)}
<div style="max-width:${emailWidth}px;margin:0 auto">
${structures
  .map((each, at) =>
    renderStructure(
      each,
      [...path, at],
      context,
      coveredBy(structures.slice(at + 1), after)
    )
  )
  .join("\n")}
</div>
${onlyOutlook("</td></tr></table>")}
</td>`
}

function renderStructure(
  structure: Structure,
  path: Path,
  context: Context,
  covered: number
) {
  const { containers, onPhone = "stack" } = structure
  const { left, right, width, gap, widths } = measureColumns(structure)
  const valign = structure.align === "middle" ? "middle" : "top"

  const columns = containers.map((each, at) =>
    renderContainer(each, widths[at], [...path, at], context)
  )
  const content =
    columns.length === 1
      ? columns[0]
      : onPhone === "keep"
        ? keptColumns(columns, widths, { gap, valign, width })
        : stackingColumns(columns, widths, { gap, valign })

  return table(
    "",
    "",
    row(
      `<td${mark(path, context)}${left || right ? ' class="s"' : ""}${bgcolor(structure.background)} style="${boxStyle(structure, structure.padding ?? usualRowPadding, under(fullColor(structure), covered))}">${content}</td>`
    ),
    Boolean(structure.radius)
  )
}

function measureColumns({ containers, padding, border, gap: between }: Structure) {
  const [, right, , left] = sides(padding ?? usualRowPadding)
  const width = Math.max(emailWidth - left - right - 2 * px(border?.width), 1)
  const gap = containers.length > 1 ? px(between ?? usualGap) : 0
  const free = Math.max(width - gap * (containers.length - 1), 1)
  const shares = containers.map((each) => Math.max(Number(each.share) || 1, 0.01))
  const all = shares.reduce((sum, each) => sum + each, 0)
  const widths = shares.map((each) => Math.floor((free * each) / all))
  return { left, right, width, gap, widths }
}

const insideOf = ({ padding, border }: Container, width: number) => {
  const [, right, , left] = sides(padding)
  return Math.max(width - left - right - 2 * px(border?.width), 1)
}

/** How wide a block in this column can be on a computer, in px. */
export const roomInColumn = (structure: Structure, at: number) =>
  insideOf(structure.containers[at], measureColumns(structure).widths[at])

/** Real table cells: they stay beside each other however narrow it gets. */
function keptColumns(
  columns: string[],
  widths: number[],
  { gap, valign, width }: { gap: number; valign: string; width: number }
) {
  const percent = (part: number) => `${Math.round((part / width) * 1000) / 10}%`
  const cells = columns.map((each, at) => {
    const cell = `<td width="${percent(widths[at])}" valign="${valign}" style="width:${percent(widths[at])}">${each}</td>`
    return at && gap
      ? `<td width="${percent(gap)}" style="width:${percent(gap)};font-size:0;line-height:0">&nbsp;</td>${cell}`
      : cell
  })
  return table("", "table-layout:fixed", row(cells.join("")))
}

/**
 * Blocks beside each other that go below each other when they don't fit, also
 * where <style> is dropped. The gap is part of them, shared out so that the
 * outer edges stay straight. Outlook gets cells of the same width instead.
 */
function stackingColumns(
  columns: string[],
  widths: number[],
  { gap, valign }: { gap: number; valign: string }
) {
  const count = columns.length
  const step = gap / count
  let result = ""
  columns.forEach((each, at) => {
    const left = Math.round(step * at)
    const right = Math.round(gap - step * (at + 1))
    const width = widths[at] + left + right
    result += onlyOutlook(
      `${at ? "</td>" : '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>'}<td width="${width}" valign="${valign}" style="padding:0 ${right}px 0 ${left}px">`
    )
    result += `<div class="c${at ? " n" : ""}" style="${style({
      display: "inline-block",
      width: "100%",
      "max-width": `${width}px`,
      "box-sizing": "border-box",
      padding: `0 ${right}px 0 ${left}px`,
      "vertical-align": valign,
      "font-size": "14px",
    })}">${each}</div>`
  })
  return `<div style="font-size:0;line-height:0;text-align:center">${result}${onlyOutlook("</td></tr></table>")}</div>`
}

function renderContainer(
  container: Container,
  width: number,
  path: Path,
  context: Context
) {
  const inside = insideOf(container, width)
  const blocks = container.blocks
    .map((each, at) =>
      row(renderBlock(each, inside, [...path, at], context), each.showOn)
    )
    .join("")
  return table(
    "",
    "",
    row(
      `<td${mark(path, context)}${bgcolor(container.background)} style="${boxStyle(container, container.padding ?? 0)}">${table("", "", blocks)}</td>`
    ),
    Boolean(container.radius)
  )
}

/** One cell. */
function renderBlock(
  block: Block,
  width: number,
  path: Path,
  context: Context
): string {
  const marked = mark(path, context)
  if (block.type === "spacer") {
    const height = px(block.height)
    return `<td${marked} height="${height}" style="height:${height}px;font-size:0;line-height:${height}px">&nbsp;</td>`
  }
  const align = sideOf(block)
  const [, right, , left] = sides(block.padding ?? 0)
  const inside = Math.max(width - left - right, 1)
  const cell = (content: string, more: Styles = {}) =>
    `<td${marked} align="${align}" style="${style({ padding: space(block.padding), "text-align": align, ...more })}">${content}</td>`

  switch (block.type) {
    case "image":
    case "video": {
      const src = safePicture(block.src, context.origin)
      if (!src) return cell("")
      const shown = Math.min(px(block.width) || inside, inside)
      // One that fills its column also does so on phones. A small one stays small.
      const fills = shown === inside ? ' class="i"' : ""
      const image = `<img${fills} src="${escapeHtml(src)}" alt="${escapeHtml(block.alt)}" width="${shown}" style="${style(
        {
          display: "inline-block",
          width: "100%",
          "max-width": `${shown}px`,
          height: "auto",
          border: "0",
          "border-radius": block.radius ? `${px(block.radius)}px` : undefined,
          "vertical-align": "top",
          "font-family": fonts.sans,
          "font-size": "14px",
          "line-height": "20px",
        }
      )}">`
      return cell(anchor(block.link, image, "text-decoration:none"), {
        "font-size": "0",
        "line-height": "0",
      })
    }
    case "text":
      return cell(renderText(block, context.style))
    case "button":
      return cell(renderButton(block, context.style))
    case "divider": {
      const color = safeColor(block.color) ?? "#dddddd"
      const thickness = px(block.thickness ?? 1, 40)
      const long = Math.min(px(block.width) || inside, inside)
      return cell(
        `<table role="presentation" width="${long}" align="${align}" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:${long}px"><tr><td style="border-top:${thickness}px solid ${color};font-size:0;line-height:0">&nbsp;</td></tr></table>`,
        { "font-size": "0", "line-height": "0" }
      )
    }
    case "social":
      return cell(renderSocial(block, context.origin))
    case "menu":
      return cell(renderMenu(block, context.style), { "font-size": "0" })
    case "html":
      return cell(harmlessHtml(block.html, context.origin))
  }
}

const fonts: Record<Font, string> = {
  sans: "Helvetica Neue,Helvetica,Arial,sans-serif",
  serif: "Georgia,Times New Roman,serif",
  mono: "Courier New,Courier,monospace",
}

const levels = { heading1: "h1", heading2: "h2", heading3: "h3" } as const

type Lettering = Pick<
  TextBlock,
  "font" | "size" | "color" | "bold" | "spacing"
>

function letters(
  block: Lettering,
  size: number,
  line: number,
  usual: EmailStyle
): Styles {
  return {
    "font-family": fonts[block.font ?? usual.font ?? "sans"] ?? fonts.sans,
    "font-size": `${size}px`,
    "line-height": `${Math.round(size * line)}px`,
    "font-weight": block.bold ? "bold" : "normal",
    "letter-spacing": Number(block.spacing)
      ? `${Number(block.spacing)}px`
      : undefined,
    color: colorOf(block, usual),
  }
}

const colorOf = ({ color }: Lettering, usual: EmailStyle) =>
  safeColor(color) ?? safeColor(usual.color) ?? "#222222"

/** Also what somebody writes in, in the editor. */
export function renderText(block: TextBlock, usual: EmailStyle = {}) {
  const tag = block.level ? (levels[block.level] ?? "p") : "p"
  const size = px(block.size ?? 15, 200)
  const line = Number(block.line ?? (block.level ? 1.25 : 1.55)) || 1.5
  return `<${tag} style="${style({ margin: "0", ...letters(block, size, line, usual) })}">${renderWords(block.text, block, usual)}</${tag}>`
}

function renderWords(words: Words, block: TextBlock, usual: EmailStyle) {
  return [words]
    .flat()
    .map((part) => {
      if (typeof part === "string") return lines(part)
      const own = style({
        color: safeColor(part.color),
        "font-size": part.size ? `${px(part.size, 200)}px` : undefined,
        "font-weight":
          part.bold === undefined ? undefined : part.bold ? "bold" : "normal",
        "font-style": part.italic ? "italic" : undefined,
        "text-decoration": part.struck
          ? "line-through"
          : part.underline
            ? "underline"
            : undefined,
      })
      if (part.link) {
        const color =
          safeColor(part.color) ??
          safeColor(block.linkColor) ??
          safeColor(usual.linkColor)
        const look = style({
          color: color ?? colorOf(block, usual),
          "text-decoration": part.underline === false ? "none" : "underline",
        })
        return anchor(part.link, lines(part.text), `${look};${own}`)
      }
      return own
        ? `<span style="${own}">${lines(part.text)}</span>`
        : lines(part.text)
    })
    .join("")
}

const buttonLook = [
  "background",
  "color",
  "border",
  "edge",
  "radius",
  "underline",
] as const satisfies (keyof ButtonLook)[]

const line = (edge: ButtonLook["border"]) => {
  const color = safeColor(edge?.color)
  return edge && color ? `${px(edge.width, 20)}px solid ${color}` : undefined
}

/** Its color is on the cell, and Outlook gets its size from mso-padding-alt. */
function renderButton(own: ButtonBlock, usual: EmailStyle) {
  const plain = buttonLook.every((name) => own[name] === undefined)
  const block = plain ? { ...own, ...usual.button } : own
  const link = safeLink(block.link)
  const [y, x] = block.inside ?? [13, 26]
  const background = safeColor(block.background)
  const radius = px(block.radius)
  const size = px(block.size ?? 15, 200)
  const cell = style({
    "background-color": background,
    border: line(block.border),
    // After the border, which would take it away again
    "border-bottom": line(block.edge),
    "border-radius": `${radius}px`,
    "mso-padding-alt": `${px(y)}px ${px(x)}px`,
  })
  const label = style({
    display: block.wide ? "block" : "inline-block",
    padding: `${px(y)}px ${px(x)}px`,
    ...letters({ bold: true, ...block }, size, 1.25, usual),
    "text-align": "center",
    "text-decoration": block.underline ? "underline" : "none",
    "border-radius": `${radius}px`,
  })
  const text = lines(block.text)
  return `<table role="presentation"${block.wide ? ' width="100%"' : ""} align="${sideOf(block)}" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate${block.wide ? ";width:100%" : ""}"><tr><td align="center"${bgcolor(background)} style="${cell}">${
    link
      ? `<a href="${escapeHtml(link)}" target="_blank" style="${label}">${text}</a>`
      : `<span style="${label}">${text}</span>`
  }</td></tr></table>`
}

export const networks: Record<SocialNetwork, { name: string; color: string }> = {
  facebook: { name: "Facebook", color: "#1877f2" },
  instagram: { name: "Instagram", color: "#e4405f" },
  linkedin: { name: "LinkedIn", color: "#0a66c2" },
  tiktok: { name: "TikTok", color: "#010101" },
  x: { name: "X", color: "#010101" },
  youtube: { name: "YouTube", color: "#ff0000" },
}

function renderSocial(block: SocialBlock, origin: string) {
  const look = block.look ?? "full"
  const size = Math.min(Math.max(px(block.size ?? 34), 16), 80)
  // The line around an outline is part of the size.
  const edge = look === "outline" ? 2 : 0
  const inside = size - 2 * edge
  const round = { circle: size / 2, rounded: size / 4, square: 0 }
  const radius = Math.round(round[block.shape ?? "circle"] ?? round.circle)
  // In whole pixels on every side, or the sign would not be in the middle.
  const space = look === "plain" ? 0 : Math.round((inside - size * 0.55) / 2)
  const picture = inside - 2 * space

  const cells = block.networks
    .filter(({ network, link }) => networks[network] && safeLink(link))
    .map(({ network, link }) => {
      const { name, color: own } = networks[network]
      const shape = block.ownColors
        ? own
        : (safeColor(block.background) ?? "#222222")
      const color = safeColor(block.color) ?? (look === "full" ? "#ffffff" : shape)
      const sign = block.ownColors
        ? look === "full" ? "light" : "own"
        : isLight(color) ? "light" : "dark"
      // Of the name, while pictures are blocked
      const letters = { light: "#ffffff", dark: "#14171e", own }
      const cell = style({
        "background-color": look === "full" ? shape : undefined,
        border: edge ? `${edge}px solid ${shape}` : undefined,
        "border-radius": look === "plain" ? undefined : `${radius}px`,
        "font-size": "0",
        "line-height": "0",
      })
      const image = `<img src="${origin}/email/social/${network}-${sign}.png" alt="${name}" width="${picture}" height="${picture}" style="display:block;border:0;font-family:${fonts.sans};font-size:10px;line-height:${picture}px;color:${letters[sign]}">`
      return `<td width="${inside}" height="${inside}" align="center" valign="middle"${look === "full" ? bgcolor(shape) : ""} style="${cell}"><a href="${escapeHtml(safeLink(link)!)}" target="_blank" title="${name}" style="display:block;padding:${space}px;text-decoration:none">${image}</a></td>`
    })
    // Without a shape around them they need more space, or thumbs hit the wrong one.
    .join(gapCell(look === "plain" ? 20 : 8))
  if (!cells) return ""
  return `<table role="presentation" align="${sideOf(block)}" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr>${cells}</tr></table>`
}

const gapCell = (width: number) =>
  `<td width="${width}" style="width:${width}px;font-size:0">&nbsp;</td>`

/** The signs exist in white and in near black. This says which is nearer. */
function isLight(color: string) {
  const [red, green, blue] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16))
  return red * 0.299 + green * 0.587 + blue * 0.114 > 138
}

function renderMenu(block: MenuBlock, usual: EmailStyle) {
  const size = px(block.size ?? 14, 200)
  const half = Math.round(px(block.gap ?? 24) / 2)
  const look = style({
    display: "inline-block",
    padding: `4px ${half}px`,
    ...letters(block, size, 1.4, usual),
    "text-decoration": "none",
  })
  return block.items
    .map(({ text, link }) => anchor(link, lines(text), look))
    .join(onlyOutlook("&nbsp;&nbsp;&nbsp;"))
}

/** A link, or only its content if nobody may click it. */
function anchor(link: string | undefined, content: string, look: string) {
  const safe = safeLink(link)
  return safe
    ? `<a href="${escapeHtml(safe)}" target="_blank" style="${look}">${content}</a>`
    : content.startsWith("<img")
      ? content
      : `<span style="${look}">${content}</span>`
}

type Styles = Record<string, string | undefined>

function style(styles: Styles) {
  return Object.entries(styles)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => `${name}:${value}`)
    .join(";")
}

function boxStyle(
  box: Structure | Container,
  padding: Space,
  shadow?: string
) {
  const color = safeColor(box.border?.color)
  return style({
    padding: space(padding),
    "background-color": safeColor(box.background),
    border:
      box.border && color
        ? `${px(box.border.width, 40)}px solid ${color}`
        : undefined,
    "border-radius": box.radius ? `${px(box.radius)}px` : undefined,
    "box-shadow": shadow,
  })
}

/** [top, right, bottom, left] */
export function sides(space: Space = 0): [number, number, number, number] {
  if (typeof space === "number") {
    const all = px(space)
    return [all, all, all, all]
  }
  const [top, right, bottom = top, left = right] = space
  return [px(top), px(right), px(bottom), px(left)]
}

function space(value: Space = 0) {
  return sides(value)
    .map((each) => (each ? `${each}px` : "0"))
    .join(" ")
}

const sideOf = ({ align }: Pick<TextBlock, "align">) =>
  align === "center" || align === "right" ? align : "left"

const bgcolor = (color: string | undefined) =>
  safeColor(color) ? ` bgcolor="${color}"` : ""

const lines = (text: string) => escapeHtml(text).replace(/\r?\n/g, "<br>")

/**
 * Outlook knows no phones, so it never gets to see what is only for them. Nor may
 * its own comments be in there, as they don't work inside of each other.
 */
function row(cells: string, showOn?: Stripe["showOn"]) {
  if (showOn === "computer") return `<tr class="d">${cells}</tr>`
  if (showOn !== "phone") return `<tr>${cells}</tr>`
  const others = cells.replace(/<!--\[if mso\]>[^]*?<!\[endif\]-->/g, "")
  return `<!--[if !mso]><!--><tr class="p" style="display:none">${others}</tr><!--<![endif]-->`
}

const onlyOutlook = (html: string) => `<!--[if mso]>${html}<![endif]-->`

/** Fills the width. Round corners need borders that don't collapse. */
function table(more: string, look: string, rows: string, round = false) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${more && ` ${more}`} style="width:100%;border-collapse:${round ? "separate" : "collapse"}${look && `;${look}`}">${rows}</table>`
}
