import type { Box, Boxes } from "@/lib/editor/dropPlaces"
import { type Email, emailWidth } from "@/lib/email/model"
import { withPolicy } from "@/lib/email/preview"
import { renderEmail, stripesBelow } from "@/lib/email/render"

import { editorCopy } from "./editorCopy"

/**
 * The page inside the canvas: exactly the HTML that is sent, marked with where
 * each part is. Nothing runs and nobody clicks in there. We only draw into it
 * from outside and measure, so the sandbox never needs scripts.
 */

const edited = ":root:not([data-sent])"

/**
 * What has no height of its own yet gets one, so that it can be seen and clicked.
 * And what is only for computers or only for phones is pale in the other view, so
 * that nobody wonders where it went.
 */
const styles = `html{overflow:hidden}
${edited} td[data-part]:has(>table:empty){height:84px}
${edited} td[data-part]:empty{height:110px}
${edited} td[data-part]>:is(p,h1,h2,h3):empty::before{content:"${editorCopy.emptyText}";opacity:.5}
${edited} tr.p{display:table-row!important;opacity:.32}
@media (max-width:${emailWidth}px){${edited} tr.p{opacity:1}${edited} tr.d{display:table-row!important;opacity:.32}}`

/** Without all of that: as people get it. */
export const showAsSent = (page: Document, sent: boolean) =>
  page.documentElement.toggleAttribute("data-sent", sent)

export const canvasPage = (email: Email) =>
  withPolicy(renderEmail(email, { marks: true }), styles)

const drawn = new WeakMap<Document, Email>()

/**
 * Draws the email again. Only what is different changes, so pictures don't blink.
 * While somebody writes in a long email, that is a single stripe, and all others
 * are left out: they are still the same objects. What is below a stripe counts
 * too, as it decides how the stripe ends.
 */
export function redraw(page: Document, email: Email) {
  const before = drawn.get(page)
  drawn.set(page, email)
  const { background, style, stripes } = email
  const kept = stripes.map((each, at) => each === before?.stripes[at])
  const same = stripes.map((_, at) =>
    kept.slice(at, at + 1 + stripesBelow(stripes, at).length).every(Boolean)
  )
  const few =
    before?.background === background &&
    before.style === style &&
    before.stripes.length === stripes.length
  const next = new DOMParser().parseFromString(
    renderEmail(email, { marks: true, skip: few ? same : undefined }),
    "text/html"
  )
  if (!few) return follow(page.body, next.body)
  const rows = rowsOf(next)
  rowsOf(page).forEach((row, at) => {
    if (!same[at]) follow(row, rows[at])
  })
}

/** One for each stripe */
const rowsOf = (page: Document) => [
  ...page.querySelectorAll("body > table > tbody > tr"),
]

function follow(old: Element, next: Element) {
  for (const { name } of [...old.attributes]) {
    if (!next.hasAttribute(name)) old.removeAttribute(name)
  }
  for (const { name, value } of next.attributes) {
    if (old.getAttribute(name) !== value) old.setAttribute(name, value)
  }
  const wanted = [...next.childNodes]
  wanted.forEach((node, at) => {
    const here = old.childNodes[at]
    if (!here) old.append(node)
    else if (here.nodeName !== node.nodeName) here.replaceWith(node)
    else if (node.nodeType === Node.ELEMENT_NODE) {
      follow(here as Element, node as Element)
    } else if (here.nodeValue !== node.nodeValue) here.nodeValue = node.nodeValue
  })
  while (old.childNodes.length > wanted.length) old.lastChild!.remove()
}

const boxOf = (element: Element): Box => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { left, top, width, height }
}

export type Measures = {
  /** Every part. "" is where the first one goes, as long as there is none. */
  boxes: Boxes
  /** The words of every text, without the space around them */
  words: Boxes
  /** Of all of the email */
  height: number
}

/** The white sheet of an empty email, and the space in it. In px. */
export const emptySheet = { top: 72, height: 348, padding: 24 }

export function measure(page: Document): Measures {
  const { width, height } = boxOf(page.body)
  const boxes = new Map<string, Box>()
  const words = new Map<string, Box>()
  for (const part of page.querySelectorAll<HTMLElement>("[data-part]")) {
    const path = part.dataset.part!
    boxes.set(path, boxOf(part))
    const text = part.querySelector(":scope > :is(p, h1, h2, h3)")
    if (text) words.set(path, boxOf(text))
  }
  // The color of a section can go from edge to edge. For people, it is as wide as
  // the email.
  for (const [path, box] of boxes) {
    const row = path.includes(".") ? undefined : boxes.get(`${path}.0`)
    if (row) boxes.set(path, { ...box, left: row.left, width: row.width })
  }
  if (boxes.size) return { boxes, words, height }
  const { top, height: high, padding } = emptySheet
  const wide = Math.min(emailWidth, width)
  boxes.set("", {
    left: (width - wide) / 2 + padding,
    top: top + padding,
    width: wide - 2 * padding,
    height: high - 2 * padding,
  })
  return { boxes, words, height: 2 * top + high }
}

/** Whether words are in a place that don't belong to the part at `own`. */
export function hasWordsIn(page: Document, place: Box, own: string) {
  const walk = page.createTreeWalker(page.body, NodeFilter.SHOW_TEXT)
  const range = page.createRange()
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (!node.nodeValue?.trim()) continue
    if (node.parentElement!.closest(`[data-part="${own}"]`)) continue
    range.selectNodeContents(node)
    for (const { left, top, width, height } of range.getClientRects()) {
      if (
        width &&
        left < place.left + place.width &&
        left + width > place.left &&
        top < place.top + place.height &&
        top + height > place.top
      ) {
        return true
      }
    }
  }
  return false
}

/** Ours, and not the blank one that every frame starts with. */
export const isReady = (page: Document) =>
  page.readyState !== "loading" && page.URL === "about:srcdoc"

export const picturesLoading = (page: Document) =>
  [...page.images].some((image) => !image.complete)

/**
 * While somebody writes, their words are shown by the field over the canvas. The
 * ones below keep their place, and get as high as the field is.
 */
export function hideWords(page: Document, path?: string, height = 0) {
  let style = page.getElementById("writing")
  if (!style) {
    style = page.createElement("style")
    style.id = "writing"
    page.head.append(style)
  }
  const rule = path
    ? `[data-part="${path}"]>*{visibility:hidden;min-height:${height}px}`
    : ""
  if (style.textContent !== rule) style.textContent = rule
}
