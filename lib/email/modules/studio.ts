import {
  address,
  button,
  column,
  email,
  image,
  line,
  link,
  row,
  social,
  spaced,
  stripe,
  text,
} from "./kit"

/* Studio: soft greys, one product in the light, white buttons with a thin edge. */

const white = "#ffffff"
const mist = "#f6f6f6"
const fog = "#ededed"
const ink = "#332c2c"
const soft = "#6b6363"
const edge = "#dcdddd"

const grey = (padding: readonly [number, number, number, number]) =>
  ({ background: mist, padding }) as const
const strong = { bold: true, color: ink, align: "center" } as const
const small = { size: 14, line: 1.6, color: soft } as const
const pill = {
  background: white,
  border: { width: 1, color: edge },
  color: "#1f2222",
  size: 15,
  radius: 8,
  inside: [12, 20],
  align: "center",
} as const

export const studioHeader = stripe([
  row(
    [
      column([
        text(["Free shipping this week. ", { text: "See the details", link, color: white }], {
          size: 13,
          line: 1.5,
          color: white,
          align: "center",
        }),
      ]),
    ],
    { background: ink, padding: [14, 30] }
  ),
  row(
    [column([image("logo-dark.png", "Your logo", { width: 115, align: "center", link })])],
    { background: "#e8e8e8", padding: [36, 30, 24, 30] }
  ),
])

export const studioHero = stripe([
  row(
    [
      column([
        text("The ring that thinks with you", {
          level: "heading1",
          ...strong,
          size: 48,
          line: 1.12,
          spacing: -1.4,
        }),
      ]),
    ],
    { background: "#e8e8e8", padding: [40, 60, 0, 60] }
  ),
  row(
    [column([image("studio-ring.jpg", "A silver ring with small lights")])],
    { background: white, padding: 0 }
  ),
  row(
    [
      column([
        button("Discover the ring", pill),
        text("Free returns within 30 days", {
          ...small,
          size: 13,
          align: "center",
          padding: [14, 0, 0, 0],
        }),
      ]),
    ],
    { background: white, padding: [0, 30, 56, 30] }
  ),
])

const cartTop = stripe([
  row(
    [column([image("logo-dark.png", "Your logo", { width: 115, align: "center", link })])],
    grey([48, 30, 36, 30])
  ),
  row(
    [
      column([
        text("Pick up where\nyou left off", {
          level: "heading1",
          ...strong,
          size: 40,
          line: 1.15,
          spacing: -1,
        }),
        text(
          "Your cart is still here, with your size and color saved. We hold it for two more days.",
          { ...small, align: "center", padding: [18, 0, 28, 0] }
        ),
        button("Return to cart", pill),
      ]),
    ],
    grey([0, 90, 52, 90])
  ),
])

export const studioCart = stripe([
  row(
    [
      column([image("studio-ring-small.jpg", "Silver ring", { width: 80, radius: 12, link })]),
      column(
        [
          text("Silver ring", { size: 15, line: 1.5, bold: true, color: ink }),
          text("Size 9, 1 piece", small),
        ],
        { share: 3 }
      ),
      column([
        text("$199.00", { size: 15, line: 1.5, bold: true, color: ink, align: "right" }),
      ], { share: 1.3 }),
    ],
    { ...grey([12, 48, 20, 48]), align: "middle", onPhone: "keep", gap: 16 }
  ),
  row([column([line(edge)])], grey([0, 48, 0, 48])),
  row(
    [
      column([text("Total", { size: 15, color: soft })]),
      column([text("$199.00", { size: 15, bold: true, color: ink, align: "right" })]),
    ],
    { ...grey([20, 48, 64, 48]), onPhone: "keep" }
  ),
])

export const studioQuote = stripe([
  row(
    [
      column(
        [
          text("★★★★★", { size: 20, color: soft, align: "center" }),
          text(
            "“I stopped looking at my phone every five minutes. That alone was worth it.”",
            {
              size: 22,
              line: 1.4,
              bold: true,
              color: ink,
              align: "center",
              padding: [18, 0, 16, 0],
            }
          ),
          text("Jamie Lee, customer since 2024", { ...small, size: 13, align: "center" }),
        ],
        { background: fog, radius: 10, padding: [56, 32] }
      ),
    ],
    grey([0, 24, 0, 24])
  ),
])

const promise = (title: string, words: string) =>
  column([
    text(title, { size: 15, line: 1.5, bold: true, color: ink, align: "center" }),
    text(words, { ...small, align: "center" }),
  ])

const promises = (words: string) => stripe([
  row(
    [
      promise("30 days", "to try it at home"),
      promise("Free shipping", "and easy returns"),
      promise("Two years", "of warranty"),
    ],
    grey([44, 36, 40, 36])
  ),
  row([column([button(words, pill)])], grey([0, 30, 72, 30])),
])

export const studioPromises = promises("Go to the shop")

export const studioFooter = stripe([
  row(
    [
      column([
        text("One sentence about your company and what it does.", {
          size: 13,
          line: 1.5,
          color: soft,
          align: "center",
        }),
        social({ color: ink, align: "center", padding: [28, 0] }),
        text(address, { size: 12, line: 1.5, color: soft, align: "center" }),
        text(
          ["You get this email because you signed up.\n", { text: "Unsubscribe", link }],
          { size: 12, line: 1.5, color: soft, align: "center", padding: [16, 0, 0, 0] }
        ),
      ]),
    ],
    { background: white, padding: [64, 140, 64, 140] }
  ),
])

export const studioAbandonedCart = email(white, [
  cartTop,
  studioCart,
  studioQuote,
  promises("Return to cart"),
  studioFooter,
])

const wordmark = stripe([
  row(
    [column([image("logo-dark.png", "Your logo", { width: 115, align: "center", link })])],
    grey([48, 30, 36, 30])
  ),
])

const top = (title: string, words: string, action: string) =>
  stripe([
    row(
      [
        column([
          text(title, {
            level: "heading1",
            ...strong,
            size: 40,
            line: 1.15,
            spacing: -1,
          }),
          text(words, { ...small, align: "center", padding: [18, 0, 28, 0] }),
          button(action, pill),
        ]),
      ],
      grey([0, 80, 52, 80])
    ),
  ])

/* Shipping */

const answer = (question: string, words: string) =>
  row(
    [
      column([
        text(question, { level: "heading3", size: 20, line: 1.4, bold: true, color: ink }),
        text(words, { ...small, padding: [8, 0, 0, 0] }),
      ]),
    ],
    grey([18, 48, 18, 48])
  )

export const studioQuestions = stripe([
  row([column([line(edge)])], grey([0, 48, 0, 48])),
  row(
    [column([text("Good to know", { size: 15, color: soft })])],
    grey([40, 48, 14, 48])
  ),
  answer("When will it arrive?", "Most orders take three to five days. The tracking link always knows the latest."),
  answer("What if it doesn’t fit?", "Send it back within 30 days and choose another size. We pay for both ways."),
  answer("Can I still change the address?", "Yes, on the page of the carrier, until the day before it arrives."),
  row([column([button("All questions", { ...pill, align: "left" })])], grey([22, 48, 72, 48])),
])

export const studioShipping = email(white, [
  wordmark,
  top(
    "Your order is on its way",
    "Order 10482 left our house this morning. You can follow it on the map until it is at your door.",
    "Track my order"
  ),
  studioCart,
  studioQuestions,
  studioFooter,
])

/* Newsletter */

const page = (padding: readonly [number, number, number, number]) =>
  ({ background: white, padding }) as const

export const studioLetter = stripe([
  row([column([image("studio-rings.jpg", "Six silver rings floating in soft light")])], page([0, 0, 0, 0])),
  row(
    [
      column([
        image("logo-dark.png", "Your logo", { width: 115, align: "center", link }),
        text("Why your finger is the calmest screen", {
          level: "heading1",
          ...strong,
          size: 40,
          line: 1.15,
          spacing: -1,
          padding: [32, 0, 24, 0],
        }),
        text(
          "Good morning! In this letter we show how the ring is made, how to find your size at home, and what comes next.\n\nWe only write when there is something to tell. Thank you for reading.",
          { ...small, size: 15, align: "center" }
        ),
      ]),
    ],
    page([8, 80, 56, 80])
  ),
])

export const studioStory = stripe([
  row(
    [
      column([
        image("studio-ring-wide.jpg", "Two silver rings, very close", { radius: 10 }),
        text("Forty steps for one ring", {
          level: "heading2",
          ...strong,
          size: 24,
          line: 1.35,
          padding: [36, 0, 14, 0],
        }),
        text(
          "Each one is milled from a single piece, then polished by hand. We spent a day in the workshop and took pictures.",
          { ...small, size: 15, align: "center", padding: [0, 24, 18, 24] }
        ),
        text([{ text: "Visit the workshop →", link, underline: false, bold: true }], {
          size: 15,
          color: ink,
          align: "center",
        }),
      ]),
    ],
    page([0, 36, 64, 36])
  ),
])

const read = (name: string, alt: string, title: string, about: string) =>
  column([
    image(name, alt, { radius: 8, link }),
    text(title, {
      level: "heading3",
      size: 16,
      line: 1.45,
      bold: true,
      color: ink,
      padding: [18, 0, 6, 0],
    }),
    text(about, small),
    text([{ text: "Read more →", link, underline: false, bold: true }], {
      size: 14,
      color: ink,
      padding: [12, 0, 0, 0],
    }),
  ])

export const studioArticles = stripe([
  row(
    [column([text("From the journal", { level: "heading2", ...strong, size: 24 })])],
    page([0, 36, 32, 36])
  ),
  row(
    [
      read("studio-ring-tile.jpg", "A silver ring", "Find your size at home", "All you need is a strip of paper and two minutes."),
      read("studio-ring-shelf.jpg", "A silver ring standing", "Keep it shining", "Three easy habits, so that silver stays silver."),
    ],
    { ...page([0, 36, 64, 36]), gap: 24 }
  ),
])

export const studioNewsletter = email(mist, [
  studioLetter,
  studioStory,
  studioArticles,
  studioFooter,
])

/* One product */

export const studioWords = stripe([
  row(
    [
      column([
        text("A quiet companion,\nwrapped around your finger", {
          level: "heading2",
          ...strong,
          size: 30,
          line: 1.2,
          spacing: -0.6,
        }),
        text(
          "It counts your steps and your sleep, and taps you softly when somebody needs you. No screen, no noise, and a battery that lasts for a week.",
          { ...small, size: 15, align: "center", padding: [20, 0, 28, 0] }
        ),
        button("See how it works", pill),
      ]),
    ],
    page([24, 80, 72, 80])
  ),
])

export const studioProduct = email(white, [
  studioHeader,
  studioHero,
  studioWords,
  studioQuote,
  studioPromises,
  studioFooter,
])

/* Activation */

export const studioActivation = email(white, [
  wordmark,
  spaced(
    top(
      "One last step",
      "Thank you for creating an account. Please confirm your address, so that your orders and their tracking links reach you.",
      "Confirm my address"
    ),
    0,
    80
  ),
  studioFooter,
])

/* Sections that are in none of the emails above */

export const studioLogo = stripe([
  row(
    [column([image("logo-dark.png", "Your logo", { width: 130, align: "center", link })])],
    grey([32, 30, 32, 30])
  ),
])

const offer = (name: string, alt: string, title: string, price: string) =>
  column([
    image(name, alt, { radius: 8, link }),
    text(title, {
      level: "heading3",
      size: 16,
      line: 1.4,
      bold: true,
      color: ink,
      align: "center",
      padding: [18, 0, 2, 0],
    }),
    text(price, { ...small, size: 15, align: "center" }),
    button("Add to cart", { ...pill, size: 14, inside: [10, 18], padding: [14, 0, 0, 0] }),
  ])

export const studioPair = stripe([
  row(
    [column([text("Two ways to wear it", { level: "heading2", ...strong, size: 30, spacing: -0.6 })])],
    page([56, 36, 32, 36])
  ),
  row(
    [
      offer("studio-ring-tile.jpg", "A silver ring", "Silver, polished", "$199.00"),
      offer("studio-ring-shelf.jpg", "A silver ring standing", "Silver, brushed", "$219.00"),
    ],
    { ...page([0, 36, 56, 36]), gap: 24 }
  ),
])

export const studioCta = stripe([
  row(
    [
      column([
        text("Try it for 30 days", {
          level: "heading2",
          ...strong,
          size: 40,
          line: 1.15,
          spacing: -1,
        }),
        text("Wear it at work, at the gym and at night. If it isn’t for you, send it back.", {
          ...small,
          size: 15,
          align: "center",
          padding: [16, 0, 28, 0],
        }),
        button("Find my size", {
          ...pill,
          background: ink,
          border: { width: 1, color: ink },
          color: white,
        }),
      ]),
    ],
    grey([72, 80, 72, 80])
  ),
])

/* A footer that offers help */

export const studioHelpFooter = stripe([
  row(
    [
      column([
        text("Questions?", { level: "heading2", ...strong, size: 22, align: "left" }),
        text("Answer this email. A person reads it and writes back, usually on the same day.", {
          ...small,
          padding: [8, 20, 0, 0],
        }),
      ], { share: 1.6 }),
      column([button("Visit the help center", { ...pill, size: 14, align: "left" })]),
    ],
    { ...grey([48, 36, 40, 36]), align: "middle", gap: 20 }
  ),
  row([column([line(edge)])], grey([0, 36, 0, 36])),
  row(
    [
      column([
        text(
          ["Your Company, 123 Market Street, Your City, 94102\n", { text: "Unsubscribe", link }, " · ", { text: "Privacy", link }],
          { size: 12, line: 1.7, color: soft }
        ),
      ]),
    ],
    grey([22, 36, 40, 36])
  ),
])
