import { escapeHtml, safeLink, safePicture } from "./safe"

/** Everything else is dropped. What was between its tags stays, as text. */
const tags = new Set(
  "a b blockquote br center code div em h1 h2 h3 h4 hr i img li ol p s small span strong sub sup table tbody td tfoot th thead tr u ul".split(
    " "
  )
)
const alone = new Set(["br", "hr", "img"])
/** Without a table of their own, these would end the one around them: ours. */
const tableParts = new Set(["tbody", "td", "tfoot", "th", "thead", "tr"])
/** Dropped with everything between them. */
const dropped =
  /<(script|style|title|textarea|iframe|object|noscript|template|svg|math|xmp|select)\b[^]*?(?:<\/\1\s*>|$)/gi
const attributes = new Set(
  "align alt bgcolor border cellpadding cellspacing colspan height role rowspan style title valign width".split(
    " "
  )
)
const badStyle = /url\s*\(|expression|javascript:|behavior|binding|position|[@\\<>{}]|\/\*/i

/**
 * Lets only harmless tags of somebody's own HTML through. The answer is put
 * together from what was understood and never copied, and every tag is closed,
 * so that nothing in it can reach the rest of the email.
 */
export function harmlessHtml(html: string, origin: string) {
  const source = html.replace(/<!--[^]*?(?:-->|$)/g, "").replace(dropped, "")
  const pieces =
    /<(\/?)([a-z][a-z\d]*)((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>=`]+))?)*)\s*\/?>|[^<]+|</gi
  const open: string[] = []
  let result = ""
  for (const [all, closing, name, given] of source.matchAll(pieces)) {
    if (!name) {
      result += escapeHtml(decode(all))
      continue
    }
    const tag = name.toLowerCase()
    if (!tags.has(tag)) continue
    if (!closing) {
      if (tableParts.has(tag) && !open.includes("table")) continue
      result += `<${tag}${readAttributes(given, origin)}>`
      if (!alone.has(tag)) open.push(tag)
    } else if (open.includes(tag)) {
      let last
      do {
        last = open.pop()
        result += `</${last}>`
      } while (last !== tag)
    }
  }
  return result + open.reverse().map((tag) => `</${tag}>`).join("")
}

function readAttributes(given: string, origin: string) {
  let result = ""
  const each = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>=`]+)))?/g
  const seen = new Set<string>()
  for (const [, name, double, single, bare] of given.matchAll(each)) {
    const attribute = name.toLowerCase()
    if (seen.has(attribute)) continue
    seen.add(attribute)
    const value = decode(double ?? single ?? bare ?? "")
    const safe =
      attribute === "href"
        ? safeLink(value)
        : attribute === "src"
          ? safePicture(value, origin)
          : attributes.has(attribute) &&
              !(attribute === "style" && badStyle.test(value))
            ? value
            : undefined
    if (safe !== undefined) result += ` ${attribute}="${escapeHtml(safe)}"`
  }
  return result
}

const names: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "©",
  reg: "®",
  euro: "€",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  bull: "•",
  middot: "·",
  rarr: "→",
  larr: "←",
  colon: ":",
  tab: "\t",
  newline: "\n",
}

/** &amp; to &, so that it is checked and escaped as what it means. */
function decode(text: string) {
  return text.replace(
    /&(?:#(\d{1,7})|#x([\da-f]{1,6})|([a-z]+));?/gi,
    (all, decimal, hex, name) => {
      if (name) return names[name.toLowerCase()] ?? all
      const code = decimal ? Number(decimal) : parseInt(hex, 16)
      return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code < 0xe000)
        ? String.fromCodePoint(code)
        : ""
    }
  )
}
