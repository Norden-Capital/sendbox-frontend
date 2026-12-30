import type { EmailStyle } from "@/lib/email/modules/readyMade"

/** What lies behind an email on its card: one calm color for each family. */
export const familyColors: Record<EmailStyle, string> = {
  Barebone: "#bcc5d8",
  Matte: "#a9c4a0",
  Protocol: "#a3a1ab",
  Arcane: "#d3a29b",
  Studio: "#cdbfae",
}

/** Always the same, so that it doesn't jump while somebody works on an email. */
export const savedColor = "#b5bac8"
