import type { ReadyMadeCategory } from "@/lib/email/modules/readyMade"

const every = (count: number) => (count === 2 ? "Both" : `All ${count}`)

/** "The logo, the address and a quote" */
function sentence(names: string[]) {
  const all = [names.slice(0, -1).join(", "), names.at(-1)]
    .filter(Boolean)
    .join(" and ")
  return all.charAt(0).toUpperCase() + all.slice(1)
}

/** The words of the pages under /emails. */
export const emailsCopy = {
  tabs: { label: "Modules", saved: "Saved", preBuilt: "Pre-built" },

  saved: {
    tabTitle: "Saved emails",
    title: "Create faster with modules",
    problem: "Your emails can't be shown",
    again: "Try again",
    options: (name: string) => `Options for ${name}`,
    preview: "Preview",
    edit: "Edit",
    kind: "Saved email",
    copy: "Make a copy",
    gone: "Somebody has already deleted this email.",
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
    tabTitle: "Email",
    problem: "This email can't be shown",
    before: "Previous",
    next: "Next",
    newTab: "Open in a new tab",
    email: "Email",
    size: "Shown area:",
    sizeOf: (width: number, height: number) => `${width} × ${height}`,
    device: "Device",
    devices: { desktop: "Desktop", tablet: "Tablet", mobile: "Mobile" },
    keys: { device: "switch the device", escape: "Esc", closes: "closes" },
    checks: {
      title: "Checks",
      toLookAt: (count: number) => `${count} to look at`,
      allWell: "Nothing to fix. This email is ready.",
      passed: (count: number) =>
        count === 1 ? "1 check passed" : `${count} checks passed`,
      /** One button: to the first place, to each of the others, and off again */
      show: "Show",
      next: "Next",
      hide: "Hide",
      /** In one of ours, all of it is an example. */
      examples: {
        links: "links",
        logo: "logo",
        address: "address",
        text: (names: string[]) =>
          names.length
            ? `${sentence(names)} ${names.length > 1 || names[0] === "links" ? "are examples" : "is an example"}. Put in your own once you use it.`
            : "All of it is an example. Put in your own once you use it.",
      },
      links: {
        title: (count: number, all: number) =>
          all === 1
            ? "The link leads nowhere"
            : count === all
              ? `${every(all)} links lead nowhere`
              : count === 1
                ? `1 of ${all} links leads nowhere`
                : `${count} of ${all} links lead nowhere`,
        empty: "Add the missing addresses in the builder.",
        example: "They still lead to an example page. Put in your own addresses.",
        both: "Some have no address, others lead to an example page. Put in your own.",
        passed: (count: number) =>
          count === 0
            ? "It has no links."
            : count === 1
              ? "The link has an address."
              : `${every(count)} links have an address.`,
      },
      pictures: {
        title: (count: number) =>
          count === 1
            ? "1 linked picture has no description"
            : `${count} linked pictures have no description`,
        text: "Say in a few words where it leads, for people who don't see pictures.",
        passed: "Linked pictures say where they lead.",
      },
      unsubscribe: {
        title: "There is no unsubscribe link",
        text: "Your customers must be able to stop these emails. Add one at the bottom.",
        passed: "It has an unsubscribe link.",
      },
      samples: {
        title: (count: number) =>
          count === 1
            ? "1 place needs your own content"
            : `${count} places need your own content`,
        names: {
          logo: "the sample logo",
          company: "the sentence about your company",
          address: "the sample address",
          quote: "a made-up customer",
          order: "a made-up order",
          button: "a button that only says “Button”",
          social: "a social link without your page",
          empty: "an empty picture",
        },
        text: (names: string[]) =>
          `${sentence(names)}. Put in your own, or delete ${names.length > 1 ? "them" : "it"}.`,
        passed: "No sample content is left.",
      },
      size: {
        tooLong: (size: number) => `With ${size} KB, it is too long for Gmail`,
        nearly: (size: number) => `With ${size} KB, it is nearly too long for Gmail`,
        text: (most: number) =>
          `Gmail shows the first ${most} KB, and the rest only after a click.`,
        passed: (size: number) => `${size} KB: Gmail shows all of it.`,
      },
    },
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
}
