import type { ReadyMadeCategory } from "@/lib/email/modules/readyMade"

/** The words of the pages under /emails. */
export const emailsCopy = {
  tabs: { label: "Modules", saved: "Saved", preBuilt: "Pre-built" },

  saved: {
    tabTitle: "Saved emails",
    title: "Create faster with modules",
    list: "Saved emails",
    count: (count: number) => (count === 1 ? "1 email" : `${count} emails`),
    problem: "Your emails can't be shown",
    again: "Try again",
    options: (name: string) => `Options for ${name}`,
    copy: "Make a copy",
    remove: "Remove",
    gone: "Somebody has already removed this email.",
    removal: (name: string) =>
      `Do you want to remove “${name}”? It will be gone for everyone.`,
    pages: "Pages",
    before: "Back",
    next: "Next",
    pageOf: (page: number, pages: number) => `Page ${page} of ${pages}`,
    text: "Build a piece once, then use it in every email. Start with your own, or with one of ours.",
    newEmail: {
      name: "New email",
      text: "Start with an empty page and build it your way.",
    },
    readyMade: {
      name: "Ready-made modules",
      text: "Find a finished piece, and make it yours.",
    },
  },

  preBuilt: {
    tabTitle: "Pre-built emails",
    title: "Pre-built emails",
    count: (count: number) => (count === 1 ? "1 email" : `${count} emails`),
    search: "Search by name",
    seeAll: "See all",
    allKinds: "All kinds",
    before: "Back",
    more: "More",
    use: "Use it",
    nothing: "Nothing found",
    nothingText: "No name fits your search.",
    clear: "Show all",
  },
  preview: {
    back: "Back",
    computer: "Computer",
    phone: "Phone",
    before: "Previous",
    next: "Next",
  },
  /** Above all of a kind */
  kinds: {
    full: "Full emails",
    header: "Headers",
    hero: "Heroes",
    body: "Body",
    cta: "Calls to action",
    products: "Products",
    quote: "Quotes",
    footer: "Footers",
  } satisfies Record<ReadyMadeCategory, string>,
  /** Of a single one */
  categories: {
    full: "Full email",
    header: "Header",
    hero: "Hero",
    body: "Body",
    cta: "CTA",
    products: "Products",
    quote: "Quote",
    footer: "Footer",
  } satisfies Record<ReadyMadeCategory, string>,

  editor: "New email",
  /** Until its own name is there */
  oneEmail: "Email",
}
