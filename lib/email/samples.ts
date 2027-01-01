/**
 * What our ready-made emails and the builder put in until somebody has their own, and
 * what would look wrong in front of a customer: a logo that isn't theirs, an address
 * that isn't there, people who don't exist. Sentences and pictures that fit for anybody
 * aren't here, as somebody may keep them on purpose. scripts/checkEmail.mjs looks that
 * all of it is still in the ready-made emails.
 */
export type Sample =
  "logo" | "company" | "address" | "quote" | "order" | "button" | "social"

/** Whole phrases, so that nobody's own words are ever taken for one */
export const samplePhrases = {
  company: ["One sentence about your company and what it does"],
  address: [
    "123 Market Street, Floor 1",
    "Your Company, 123 Market Street",
    "Your City, 94102",
  ],
  quote: [
    "I know what to do next without thinking about it.",
    "Alex Morgan, product designer",
    "I stopped looking at my phone every five minutes. That alone was worth it.",
    "Jamie Lee, customer since 2024",
    "My shelf went from eleven bottles to three. My skin has never been calmer.",
    "Alex Morgan Member since 2024",
    "We used to have four apps for this. Now we have one, and a quiet afternoon.",
    "Robin Hale Runs a small print shop",
  ],
  order: ["Order 10482"],
} satisfies Partial<Record<Sample, string[]>>

/** With any space or new line between the words, and both kinds of apostrophes */
const patternOf = (phrases: string[]) =>
  new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${phrases
      .map((phrase) =>
        phrase
          .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
          .replace(/'/g, "['’]")
          .replace(/ /g, "\\s+")
      )
      .join("|")})(?![\\p{L}\\p{N}])`,
    "giu"
  )

const patterns = Object.entries(samplePhrases).map(
  ([sample, phrases]) => [sample as Sample, patternOf(phrases)] as const
)

/** All that is a sample in a text, each from its first letter to after its last one. */
export function samplesIn(text: string) {
  const found: { sample: Sample; from: number; to: number }[] = []
  for (const [sample, pattern] of patterns) {
    let last
    for (const { 0: words, index } of text.matchAll(pattern)) {
      const to = index + words.length
      // The street and the city are one address, and a quote belongs to its person.
      if (last && /^[\s,.”"]*$/.test(text.slice(last.to, index))) last.to = to
      else found.push((last = { sample, from: index, to }))
    }
  }
  return found.sort((a, b) => a.from - b.from)
}

/** On any address, as somebody may have put it into their own HTML */
const logos = /^(https?:\/\/[^/]+)?\/email\/modules\/(logo|mark)-[\w-]+\.\w+$/i

/** The sample logo, or a picture that still says it is one */
export const isSampleLogo = (src: string, alt = "") =>
  logos.test(src.trim()) || /^your logo$/i.test(alt.trim())

/** A new button says so until somebody writes on it. */
export const isSampleButton = (text: string) => /^button$/i.test(text.trim())

/** The start page of a network, as new social signs have it, and nobody's own page */
export const isSampleProfile = (link: string) =>
  /^https?:\/\/(www\.)?(facebook|instagram|linkedin|tiktok|x|youtube)\.com\/?$/i.test(
    link.trim()
  )
