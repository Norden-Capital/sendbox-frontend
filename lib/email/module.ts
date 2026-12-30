import {
  type Color,
  type Email,
  emailVersion,
  type Module,
  type Stripe,
  type Structure,
} from "./model"

/** An email with only this module in it: what a preview shows. */
export function moduleAsEmail(
  { content }: Module,
  background: Color = "#ffffff"
): Email {
  return { version: emailVersion, background, stripes: [inStripe(content)] }
}

function inStripe(content: Module["content"]): Stripe {
  if (content.type === "stripe") return content
  const structure: Structure =
    content.type === "structure"
      ? content
      : {
          type: "structure",
          // One column of two, in the middle
          padding: [0, 160],
          containers: [content],
        }
  return { type: "stripe", padding: 20, structures: [structure] }
}
