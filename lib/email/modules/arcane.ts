import {
  address,
  column,
  email,
  image,
  line,
  link,
  menu,
  row,
  social,
  space,
  spaced,
  stripe,
  text,
} from "./kit"

/* Arcane: deep wine red, large serif letters, close-up photos, quiet links. */

const wine = "#300610"
const plum = "#431d26"
const cream = "#f9f9ed"
const light = "#fcf3ed"
const soft = "#efe1d8"
const quiet = "#b09996"

const large = {
  font: "serif",
  size: 56,
  line: 1.05,
  spacing: -1.5,
  color: light,
} as const
const plain = { size: 15, line: 1.5, spacing: 0.2, color: soft } as const

export const arcaneHeader = stripe(
  [
    row([column([image("logo-light.png", "Your logo", { width: 115, link })])], {
      background: plum,
      padding: [36, 32, 20, 32],
    }),
  ]
)

export const arcaneOffer = stripe([
  row(
    [
      column([
        text("Use code\nGLOW15", { level: "heading1", ...large, size: 64 }),
        text("15% off everything until Sunday night.", {
          ...plain,
          size: 16,
          padding: [18, 0, 20, 0],
        }),
        text([{ text: "Shop with the code →", link, underline: false, bold: true }], {
          size: 16,
          color: light,
        }),
      ]),
    ],
    { background: plum, padding: [32, 32, 8, 32] }
  ),
  row(
    [
      column([
        image("arcane-offer.jpg", "Three cards: white cream, a clear drop, and a face with freckles"),
      ]),
    ],
    { background: plum, padding: 0 }
  ),
])

const words = (title: string, about: string, more: string) =>
  column([
    text(title, { level: "heading3", size: 18, line: 1.4, bold: true, color: light }),
    text(about, { ...plain, padding: [10, 0, 14, 0] }),
    text([{ text: more, link, underline: false, bold: true }], { ...plain, color: light }),
  ])

export const arcaneProducts = stripe([
  row(
    [column([text("New on the shelf", { level: "heading2", ...large })])],
    { background: wine, padding: [80, 32, 48, 32] }
  ),
  row(
    [
      column([image("arcane-serum.jpg", "A face with white cream under the eye", { link })]),
      words(
        "Bright morning serum",
        "Vitamin C for tired skin. Smooth it on after washing, then add sun protection for the day.",
        "Shop the serum →"
      ),
    ],
    { background: wine, padding: [0, 32], gap: 28, align: "middle" }
  ),
  row(
    [
      words(
        "Quiet night cream",
        "A rich cream that works while you sleep, for skin that feels dry or tight.",
        "Shop the cream →"
      ),
      column([image("arcane-face.jpg", "A face with freckles, close up", { link })]),
    ],
    { background: wine, padding: [56, 32, 40, 32], gap: 28, align: "middle" }
  ),
])

export const arcaneCta = stripe([
  row(
    [
      column(
        [
          text("Join us on the journey", {
            level: "heading2",
            size: 22,
            bold: true,
            color: wine,
            align: "center",
          }),
          text(
            "New drops, member prices, and a note when your favorites are back. That is all we write about.",
            {
              size: 19,
              line: 1.5,
              color: wine,
              align: "center",
              padding: [22, 0, 32, 0],
            }
          ),
          text([{ text: "Become a member →", link, underline: false, bold: true }], {
            size: 16,
            color: wine,
            align: "center",
          }),
        ],
        { background: cream, padding: [72, 36] }
      ),
    ],
    { background: wine, padding: [48, 32] }
  ),
])

export const arcaneFooter = stripe([
  row([column([line("#4c232d")])], { background: wine, padding: 0 }),
  row(
    [
      column([
        text("One sentence about your company and what it does.", {
          size: 13,
          line: 1.5,
          color: quiet,
        }),
        social({ color: light, padding: [28, 0] }),
        text(address, { size: 12, line: 1.5, color: quiet }),
        text(
          ["You get this email because you signed up. ", { text: "Unsubscribe", link, color: soft }],
          { size: 12, line: 1.5, color: quiet, padding: [16, 0, 0, 0] }
        ),
      ]),
    ],
    { background: wine, padding: [64, 32] }
  ),
])

export const arcaneSale = email("#ffffff", [
  arcaneHeader,
  arcaneOffer,
  arcaneProducts,
  arcaneCta,
  arcaneFooter,
])

/* Everything below stands on wine red. */

const deep = (top: number, bottom: number) =>
  ({ background: wine, padding: [top, 32, bottom, 32] }) as const
const arrow = (words: string) =>
  text([{ text: words, link, underline: false, bold: true }], { size: 16, color: light })

const logo = stripe([
  row([column([image("logo-light.png", "Your logo", { width: 115, link })])], deep(36, 20)),
])

/* Newsletter */

export const arcaneLetter = stripe([
  row(
    [
      column([
        text("Slow mornings", { level: "heading1", ...large, size: 64, padding: [0, 0, 28, 0] }),
        text(
          "Hello,\n\nthis is the letter for people who like to take five minutes longer. Once a month we write down what we learned about skin, light, and good habits.\n\nThis time: how to wake up a tired face, and why less is often more.\n\nThank you for reading,\nMara",
          plain
        ),
      ]),
    ],
    deep(56, 64)
  ),
  row([column([image("arcane-profile.jpg", "A face from the side, with cream on the cheek")])], {
    background: wine,
    padding: 0,
  }),
])

const tip = (number: string, title: string, about: string) =>
  row(
    [
      column([text(number, { font: "serif", size: 40, line: 1, color: quiet })], { share: 1 }),
      column(
        [
          text(title, { level: "heading3", size: 18, line: 1.4, bold: true, color: light }),
          text(about, { ...plain, padding: [8, 0, 0, 0] }),
        ],
        { share: 6 }
      ),
    ],
    { ...deep(24, 24), onPhone: "keep" }
  )

export const arcaneTips = stripe([
  row([column([text("Three good habits", { level: "heading2", ...large })])], deep(80, 32)),
  tip("1", "Try it on your arm first", "New cream? Put a little on the inside of your arm and wait a day."),
  tip("2", "Dress your skin for the weather", "Light in summer, rich in winter. Skin feels the season before you do."),
  tip("3", "Write down what helps", "Two words each evening are enough. After a month you know what works."),
])

export const arcaneQuote = stripe([
  row(
    [
      column([
        text(
          "“My shelf went from eleven bottles to three. My skin has never been calmer.”",
          { ...large, size: 44, line: 1.2, spacing: -0.8, padding: [0, 0, 32, 0] }
        ),
        text([{ text: "Alex Morgan", bold: true, color: light }, "\nMember since 2024"], {
          ...plain,
          size: 16,
        }),
      ]),
    ],
    deep(64, 64)
  ),
])

export const arcaneStory = stripe([
  row(
    [
      column([
        image("arcane-gel.jpg", "Clear gel with two bubbles, very close"),
        text("What is really in a bottle?", {
          level: "heading2",
          size: 24,
          line: 1.35,
          bold: true,
          color: light,
          padding: [36, 0, 12, 0],
        }),
        text(
          "Water, mostly. We show you which of the other ingredients do the work, and which ones only sound good.",
          { ...plain, size: 16, padding: [0, 24, 24, 0] }
        ),
        arrow("Read the story →"),
      ]),
    ],
    deep(0, 80)
  ),
])

export const arcaneNewsletter = email("#ffffff", [
  logo,
  arcaneLetter,
  arcaneTips,
  arcaneQuote,
  arcaneStory,
  arcaneFooter,
])

/* Order */

const placed = stripe([
  row(
    [
      column([
        text("Your order is in", { level: "heading1", ...large, size: 64 }),
        text(
          "Thank you! Order 10482 is confirmed. We pack it by hand and write to you again as soon as it is on its way, usually within one day.",
          { ...plain, padding: [24, 24, 28, 0] }
        ),
        arrow("See my order →"),
      ]),
    ],
    deep(56, 56)
  ),
])

const piece = (name: string, alt: string, title: string, about: string, price: string) =>
  row(
    [
      column([image(name, alt, { link })]),
      column(
        [
          text(title, { level: "heading3", font: "serif", size: 22, line: 1.25, color: light }),
          text(about, { ...plain, size: 14, color: quiet, padding: [4, 0, 0, 0] }),
        ],
        { share: 4 }
      ),
      column([text(price, { ...plain, color: light, align: "right" })], { share: 1.3 }),
    ],
    { ...deep(16, 16), gap: 16, align: "middle", onPhone: "keep" }
  )

const amount = (name: string, value: string, strong = false) => {
  const cell = { background: plum, padding: [13, 16] } as const
  const look = { ...plain, bold: strong, color: strong ? light : soft } as const
  return row(
    [column([text(name, look)], cell), column([text(value, { ...look, align: "right" })], cell)],
    { background: wine, padding: [0, 32, 2, 32], gap: 0, onPhone: "keep" }
  )
}

export const arcaneOrderList = stripe([
  piece("arcane-cream.jpg", "White cream on blue", "Daily cream", "50 ml, 1 piece", "$48.00"),
  piece("arcane-drop.jpg", "A clear drop", "Overnight oil", "30 ml, 2 pieces", "$72.00"),
  row([column([space(24)])], { background: wine, padding: 0 }),
  amount("Products", "$120.00"),
  amount("Shipping", "Free"),
  amount("Tax", "$9.60"),
  amount("Total", "$129.60", true),
  row([column([space(80)])], { background: wine, padding: 0 }),
])

export const arcaneOrder = email("#ffffff", [logo, placed, arcaneOrderList, arcaneFooter])

/* Cart */

const kept = (name: string, alt: string, title: string, about: string, price: string) =>
  row(
    [
      column([image(name, alt, { link })]),
      column(
        [
          text(title, { level: "heading3", font: "serif", size: 28, line: 1.2, color: light }),
          text(about, { ...plain, color: quiet, padding: [10, 0, 12, 0] }),
          text(price, { font: "serif", size: 20, color: light }),
        ],
        { share: 1.7 }
      ),
    ],
    { ...deep(12, 12), gap: 28, align: "middle" }
  )

export const arcaneKept = stripe([
  kept("arcane-cream.jpg", "White cream on blue", "Daily cream", "Light and quick to dry. For the morning, under everything else.", "$48.00"),
  kept("arcane-drop.jpg", "A clear drop", "Overnight oil", "Three drops before bed. Works well with the daily cream.", "$36.00"),
])

export const arcaneCart = email("#ffffff", [
  logo,
  stripe([
    row(
      [
        column([
          text("Still thinking\nit over?", { level: "heading1", ...large, size: 64 }),
          text("Take your time. We keep these two for you until Friday.", {
            ...plain,
            padding: [24, 0, 0, 0],
          }),
        ]),
      ],
      deep(56, 40)
    ),
  ]),
  arcaneKept,
  stripe([row([column([arrow("Back to my cart →")])], deep(28, 32))]),
  spaced(arcaneQuote, 56, 40),
  arcaneCta,
  arcaneFooter,
])

/* Welcome */

export const arcaneHello = stripe([
  row(
    [
      column([
        text("Welcome", { level: "heading1", ...large, size: 72 }),
        text(
          "Thank you for joining us. From now on you hear first about new things, and your orders are remembered for next time.",
          { ...plain, size: 16, padding: [20, 24, 0, 0] }
        ),
      ]),
    ],
    deep(48, 48)
  ),
  row([column([image("arcane-eye.jpg", "An eye and freckles, with a drop of golden cream")])], {
    background: wine,
    padding: 0,
  }),
])

export const arcaneWelcome = email("#ffffff", [
  logo,
  arcaneHello,
  arcaneProducts,
  arcaneCta,
  arcaneFooter,
])

export const arcaneMenu = stripe([
  row([column([image("logo-light.png", "Your logo", { width: 130, align: "center", link })])], deep(36, 28)),
  row([column([line("#5a3039")])], deep(0, 0)),
  row(
    [
      column([
        menu(["New in", "Face", "Body", "Journal"], {
          font: "serif",
          size: 17,
          color: light,
          gap: 32,
          align: "center",
        }),
      ]),
    ],
    deep(16, 18)
  ),
  row([column([line("#5a3039")])], deep(0, 0)),
])

/* A footer with a menu */

export const arcaneMenuFooter = stripe([
  row(
    [
      column([
        text("Stay a little longer", {
          ...large,
          size: 36,
          line: 1.15,
          spacing: -0.8,
          align: "center",
        }),
        menu(["Shop", "Stores", "Journal", "Help"], {
          size: 15,
          color: light,
          gap: 28,
          align: "center",
          padding: [26, 0, 30, 0],
        }),
        social({ look: "outline", shape: "circle", size: 36, color: light, background: light, align: "center" }),
      ]),
    ],
    { background: plum, padding: [56, 32, 44, 32] }
  ),
  row(
    [
      column([
        text(
          ["123 Market Street, Floor 1, Your City, 94102\n", { text: "Unsubscribe", link, color: soft }],
          { size: 12, line: 1.7, color: quiet, align: "center" }
        ),
      ]),
    ],
    deep(24, 28)
  ),
])
