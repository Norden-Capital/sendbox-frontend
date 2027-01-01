import { emailWidth } from "@/lib/email/model"

/** In ms. A little longer than the movements in app/playground.css. */
export const movement = 750

/**
 * What has the window: the email with its panels, the HTML in the left half beside it, or
 * all of it the email alone.
 */
export type Place = "editing" | "html" | "whole"

/** Of the dots, beside the page and between it and the HTML. In px. */
const edge = 48
const gap = 24

/**
 * The structure on the left and the panel on the right float over the page, this far from
 * its edges. So the page lies around them, and its scrollbar stays free. Also in
 * app/playground.css. In px.
 */
const structureWidth = 240
const panelWidth = 320
const air = 16
/** What the pages and pictures in it can have */
export const panelRoom = panelWidth - 36
/** At both sides of the window, for them and a little beside them */
const onLeft = edge + air + structureWidth + air
const onRight = edge + air + panelWidth + air

/** So far from the left, something can stand beside the email. */
export const besideEdge = onLeft - air / 2

/**
 * With less room than this, the full page gets smaller too: the email on it, and a
 * little of the page on each side. It would look as on a phone otherwise.
 */
const narrowestPage = 620
/** This much of the page stays beside an email that goes aside. */
const margin = 24

/** On the left and on the right of the page, in px. With the HTML, from the middle on. */
const free = (place: Place) => (place === "html" ? [gap / 2, edge] : [edge, edge])
const shareOf = (place: Place) => (place === "html" ? 0.5 : 1)

/** How the page lies in there. All in px, but for the scale. */
export type Lay = {
  scale: number
  /** How wide the page is */
  page: number
  /** How far it is from its own place */
  shift: number
  /** How far the email is from the middle of the page */
  inner: number
}

/**
 * The two take no room from the page. Only where one would cover the email itself, that
 * goes aside: on its page if it can, or together with it, and as far as it has to. Between
 * both of them it gets smaller where there isn't room for all of it.
 */
export function layOf(place: Place, window: number, width?: number): Lay {
  const [left, right] = free(place)
  const room = window * shareOf(place) - left - right
  const email = Math.min(width ?? emailWidth, emailWidth)
  const open = place === "editing" ? window - onLeft - onRight : Infinity
  const scale = Math.min(1, room / (width ?? narrowestPage), open / email)
  const page = width ? width * scale : room
  const half = (email * scale) / 2
  const middle = window / 2
  const move =
    place === "editing"
      ? Math.max(onLeft + half, Math.min(middle, window - onRight - half)) - middle
      : 0
  const most = Math.max(0, page / 2 - half - margin)
  const inner = Math.max(-most, Math.min(most, move))
  return { scale, page, shift: move - inner, inner }
}

/** The same for CSS. So it is right from the start, before the window was measured. */
export function roomInCss(place: Place) {
  const [left, right] = free(place)
  return `calc(${100 * shareOf(place)}cqw - ${left + right}px)`
}
export function innerInCss(place: Place) {
  return place === "editing" ? `min(0px, 50cqw - ${onRight + emailWidth / 2}px)` : "0px"
}

/** Where the middle of the page is */
export function middleInCss(place: Place, shift = 0) {
  const [left, right] = free(place)
  return `calc(${100 - 50 * shareOf(place)}% + ${(left - right) / 2 + shift}px)`
}
