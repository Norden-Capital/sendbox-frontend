import { exportEmail } from "./export"
import { harmlessHtml } from "./html"
import type { Block, Email, TextBlock } from "./model"
import { safeLink, safePicture } from "./safe"
import {
  isSampleButton,
  isSampleLogo,
  isSampleProfile,
  type Sample,
  samplesIn,
} from "./samples"

/**
 * Where something is in the HTML that render.ts makes with `marks`: in the part with
 * this data-part, and there a tag, or the letters from one to the other.
 */
export type Spot = {
  part: string
  /** It can't be seen on the others. */
  showOn?: "computer" | "phone"
  tag?: { name: string; at: number }
  letters?: { from: number; to: number }
}

export type Checks = {
  links: {
    all: number
    /** Those that lead nowhere, in the order of the email */
    nowhere: Spot[]
    /** How many of them have no address that somebody could open. */
    empty: number
    /** And how many lead to an example page, as in our ready-made emails. */
    example: number
  }
  /** Pictures that are a link. Without a description, nobody knows where it leads. */
  pictures: { all: number; without: Spot[] }
  /** A way to get no more of these emails. It may be there and lead nowhere. */
  unsubscribe: "works" | "nowhere" | "missing"
  /** What nobody has put their own in for */
  samples: {
    spots: Spot[]
    /** A place for a picture that has none is "empty". */
    kinds: (Sample | "empty")[]
  }
  size: {
    /** In KB, as it is sent */
    kb: number
    /** Gmail cuts it off, or nearly does. */
    isLong: boolean
  }
}

/** Nobody's page: these names are kept for examples. */
const example = /^https?:\/\/(www\.)?example\.(com|net|org)(?![\w.-])/i

/** In English and French, after the accents are taken off */
const unsubscribe = /unsubscrib|desabonn|desinscri/i
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "")

/** What would hurt an email that is sent to customers. Only what is surely so. */
export function checkEmail(email: Email, name: string, origin: string): Checks {
  const links: Checks["links"] = { all: 0, nowhere: [], empty: 0, example: 0 }
  const pictures: Checks["pictures"] = { all: 0, without: [] }
  const samples: Checks["samples"] = { spots: [], kinds: [] }
  let end: Checks["unsubscribe"] = "missing"

  function link(address: string | undefined, words: string, spot: Spot) {
    links.all++
    const safe = safeLink(address)
    const isExample = !!safe && example.test(safe)
    const leads = !!safe && !isExample
    if (unsubscribe.test(plain(`${words} ${address ?? ""}`)) && end !== "works") {
      end = leads ? "works" : "nowhere"
    }
    if (leads) return
    if (isExample) links.example++
    else links.empty++
    links.nowhere.push(spot)
  }
  function linkedPicture(alt: string | undefined, spot: Spot) {
    pictures.all++
    if (!alt?.trim()) pictures.without.push(spot)
  }
  function sample(kind: Sample | "empty", spot: Spot) {
    samples.spots.push(spot)
    if (!samples.kinds.includes(kind)) samples.kinds.push(kind)
  }

  function look(block: Block, spot: Spot) {
    switch (block.type) {
      case "image":
      case "video": {
        if (!safePicture(block.src, "")) {
          sample("empty", spot)
          return
        }
        const image = { ...spot, tag: { name: "img", at: 0 } }
        if (isSampleLogo(block.src, block.alt)) sample("logo", image)
        // An image needs no link, but a video is nothing without one.
        if (!block.link && block.type === "image") return
        link(block.link, block.alt, image)
        linkedPicture(block.alt, image)
        return
      }
      case "text":
        return lookAtWords(block.text, spot)
      case "button": {
        const button = { ...spot, tag: { name: "table", at: 0 } }
        link(block.link, block.text, button)
        if (isSampleButton(block.text)) sample("button", button)
        return
      }
      case "menu": {
        let from = 0
        for (const { text, link: address } of block.items) {
          const to = from + lettersOf(text)
          link(address, text, { ...spot, letters: { from, to } })
          from = to
        }
        return
      }
      case "social": {
        // One without an address isn't in the email at all.
        let at = 0
        for (const { link: address } of block.networks) {
          const isThere = !!safeLink(address)
          const sign = isThere ? { ...spot, tag: { name: "img", at: at++ } } : spot
          link(address, "", sign)
          if (isSampleProfile(address)) sample("social", sign)
        }
        return
      }
      case "html":
        return lookAtHtml(block.html, spot)
      case "divider":
      case "spacer":
    }
  }

  function lookAtWords(words: TextBlock["text"], spot: Spot) {
    let whole = ""
    for (const part of [words].flat()) {
      const text = typeof part === "string" ? part : part.text
      const from = lettersOf(whole)
      whole += text
      if (typeof part !== "string" && part.link) {
        link(part.link, text, { ...spot, letters: { from, to: lettersOf(whole) } })
      }
    }
    for (const { sample: kind, from, to } of samplesIn(whole)) {
      const letters = {
        from: lettersOf(whole.slice(0, from)),
        to: lettersOf(whole.slice(0, to)),
      }
      sample(kind, { ...spot, letters })
    }
  }

  function lookAtHtml(source: string, spot: Spot) {
    // What comes out of there always has its values in double quotes, and no < in them.
    const html = harmlessHtml(source, "")
    let images = 0
    let anchors = 0
    for (const [all, attributes, inside] of html.matchAll(
      /<a\b([^>]*)>([^]*?)<\/a>|<img\b[^>]*>/g
    )) {
      const inThere = [...all.matchAll(/<img\b([^>]*)>/g)].map(([, own]) => ({
        src: valueOf(own, "src"),
        alt: valueOf(own, "alt") ?? "",
        spot: { ...spot, tag: { name: "img", at: images++ } },
      }))
      for (const { src, alt, spot } of inThere) {
        if (src && isSampleLogo(src, alt)) sample("logo", spot)
      }
      if (attributes === undefined) continue
      const words = [textOf(inside), ...inThere.map(({ alt }) => alt)].join(" ")
      const tag = { name: "a", at: anchors++ }
      link(valueOf(attributes, "href"), words, { ...spot, tag })
      if (inThere.length && !textOf(inside).trim()) {
        linkedPicture(words, inThere[0].spot)
      }
    }
    for (const { sample: kind, from, to } of samplesIn(textOf(html))) {
      sample(kind, { ...spot, letters: { from, to } })
    }
  }

  email.stripes.forEach((stripe, a) =>
    stripe.structures.forEach((structure, b) =>
      structure.containers.forEach((container, c) =>
        container.blocks.forEach((block, d) =>
          look(block, {
            part: [a, b, c, d].join("."),
            showOn: stripe.showOn ?? block.showOn,
          })
        )
      )
    )
  )
  const { size: kb, isLong } = exportEmail(email, name, origin)
  return { links, pictures, unsubscribe: end, samples, size: { kb, isLong } }
}

/* For HTML that harmlessHtml has put together */
const textOf = (html: string) => unescape(html.replace(/<[^>]*>/g, ""))
const valueOf = (attributes: string, name: string) => {
  const value = attributes.match(new RegExp(` ${name}="([^"]*)"`))?.[1]
  return value === undefined ? undefined : unescape(value)
}
const signs: Record<string, string> = {
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&amp;": "&",
}
const unescape = (text: string) =>
  text.replace(/&(lt|gt|quot|#39|amp);/g, (all) => signs[all])

/** A new line is a tag in the HTML, and no letter. */
const lettersOf = (text: string) => text.replace(/\r?\n/g, "").length

/** The places of a spot on a page, in px from its top left. Nothing if it can't be seen. */
export function placesOf({ part, tag, letters }: Spot, page: Document): DOMRect[] {
  const cell = page.querySelector(`[data-part="${part}"]`)
  const own = tag ? cell?.getElementsByTagName(tag.name)[tag.at] : cell
  if (!own) return []
  const boxes = letters ? rangeOf(own, letters).getClientRects() : own.getClientRects()
  return [...boxes].filter(({ width, height }) => width && height)
}

function rangeOf(element: Element, { from, to }: { from: number; to: number }) {
  const page = element.ownerDocument
  const range = page.createRange()
  range.selectNodeContents(element)
  const texts = page.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  let before = 0
  while (texts.nextNode()) {
    const text = texts.currentNode as Text
    const after = before + text.length
    if (from >= before && from < after) range.setStart(text, from - before)
    if (to > before && to <= after) range.setEnd(text, to - before)
    before = after
  }
  return range
}
