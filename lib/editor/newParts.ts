import type { Block, Color, Container, Structure } from "@/lib/email/model"

import type { Section } from "./parts"

/** What each tool puts into the email, before it takes the look of the rest. */
const blocks = {
  image: { type: "image", src: "", alt: "", padding: [10, 0] },
  text: { type: "text", text: "", padding: [10, 0] },
  heading: { type: "text", level: "heading1", text: "", padding: [10, 0] },
  button: { type: "button", text: "Button", link: "", padding: [10, 0] },
  spacer: { type: "spacer", height: 32 },
  divider: { type: "divider", color: "#dddddd", padding: [10, 0] },
  social: {
    type: "social",
    align: "center",
    networks: [
      { network: "facebook", link: "https://facebook.com" },
      { network: "instagram", link: "https://instagram.com" },
      { network: "x", link: "https://x.com" },
    ],
    padding: [10, 0],
  },
  menu: {
    type: "menu",
    align: "center",
    items: [
      { text: "Home", link: "" },
      { text: "About", link: "" },
      { text: "Contact", link: "" },
    ],
    padding: [10, 0],
  },
  video: { type: "video", link: "", src: "", alt: "", padding: [10, 0] },
  html: { type: "html", html: "", padding: [10, 0] },
} satisfies Record<string, Block>

export type NewBlock = keyof typeof blocks

export const newBlock = (kind: NewBlock): Block => structuredClone(blocks[kind])

/** Empty columns. Each number is one, and how wide it is beside the others. */
export function newColumns(shares: readonly number[]): Container[] {
  const same = shares.every((share) => share === shares[0])
  return shares.map((share) =>
    same ? { type: "container", blocks: [] } : { type: "container", share, blocks: [] }
  )
}

export function newSection(
  containers: Container[] = newColumns([1]),
  background?: Color
): Section {
  const row: Structure = { type: "structure", padding: [20, 30], containers }
  return {
    type: "stripe",
    structures: [background ? { ...row, background } : row],
  }
}
