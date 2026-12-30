import type { Email } from "./model"
import { renderEmail } from "./render"

/** Gmail cuts off what comes after this. In KB. */
export const gmailCutsAt = 102
/** From here on we say so. */
const warnFrom = 90

/**
 * An email as HTML for another program. All of our pictures get their whole
 * address, as that program doesn't know where they are.
 */
export function exportEmail(email: Email, title: string, origin: string) {
  const html = renderEmail(email, { title, origin })
  const size = Math.ceil(new TextEncoder().encode(html).length / 1024)
  return {
    html,
    /** In KB */
    size,
    isLong: size >= warnFrom,
    /** It has pictures that nobody else can see, as this computer isn't online. */
    hasLocalPictures: isLocal(origin) && html.includes(`="${origin}/`),
  }
}

/** Addresses that only work on this computer, or in this house */
const isLocal = (origin: string) =>
  /^(localhost|.+\.localhost|127\..+|\[::1\]|10\..+|192\.168\..+|172\.(1[6-9]|2\d|3[01])\..+)$/.test(
    new URL(origin).hostname
  )

/** What Windows and Macs allow, so that no browser has to change it. */
export const fileNameOf = (name: string) =>
  `${
    name
      .replace(/[\\/:*?"<>|\p{Cc}]+/gu, " ")
      .replace(/\s+/g, " ")
      .replace(/^[ .]+|[ .]+$/g, "") || "Email"
  }.html`
