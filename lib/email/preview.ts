import type { Email } from "./model"
import { renderEmail } from "./render"

/**
 * For the sandbox of every frame that shows an email. No scripts, forms, new
 * windows or leaving the page. It keeps our address, because some browsers
 * refuse its pictures otherwise.
 *
 * NEVER add allow-scripts: together with allow-same-origin, a script in an email
 * could take the sandbox off and act as the person who is signed in.
 */
export const previewSandbox = "allow-same-origin"

/** A second lock, in case something ever gets past the first one. */
const previewPolicy =
  "default-src 'none'; img-src 'self' https: data:; style-src 'unsafe-inline'; font-src https:"

/**
 * The HTML that would be sent, plus what only a preview needs.
 *
 * @param marks with data-part on every part, to find it again
 */
export function renderPreview(email: Email, title: string, styles = "", marks = false) {
  return withPolicy(renderEmail(email, { title, marks }), styles)
}

/** The policy comes first in the head, as it only counts for what follows it. */
export function withPolicy(html: string, styles: string) {
  return html
    .replace(
      "<head>",
      () =>
        `<head>\n<meta http-equiv="Content-Security-Policy" content="${previewPolicy}">`
    )
    .replace("</head>", () => `<base target="_blank"><style>${styles}</style></head>`)
}
