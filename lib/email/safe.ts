/** Text for HTML, also inside "quotes". */
export function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

/** Browsers skip these inside an address, so "java\nscript:" would work. */
const hidden = /[\u0000-\u0020\u007f-\u00a0\u200b-\u200f\u2028-\u202e\u2060\ufeff]/

/** The link if somebody may click it: http, https, mailto or tel. */
export function safeLink(link: string | undefined) {
  const trimmed = link?.trim()
  if (!trimmed || hidden.test(trimmed)) return undefined
  return /^(https?:\/\/[^/\\]|mailto:[^/]|tel:[+\d(])/i.test(trimmed)
    ? trimmed
    : undefined
}

/**
 * The address of a picture. Ours start with /email/, or with /files/ if somebody
 * has uploaded them. They need the address of SENDBOX before them, as an email has
 * no page it belongs to.
 */
export function safePicture(src: string, origin: string) {
  const trimmed = src.trim()
  if (hidden.test(trimmed)) return undefined
  if (/^\/(email|files)\/[\w./-]+$/.test(trimmed) && !trimmed.includes("..")) {
    return origin + trimmed
  }
  return /^https?:\/\/[^/\\]/i.test(trimmed) ? trimmed : undefined
}

/** A color that can't be anything else. */
export function safeColor(color: string | undefined) {
  return color && /^#[\da-f]{6}$/i.test(color) ? color : undefined
}

/** A size in whole px that can't be anything else. */
export function px(size: unknown, most = 2000) {
  const number = Math.round(Number(size))
  return Number.isFinite(number) ? Math.min(Math.max(number, 0), most) : 0
}
