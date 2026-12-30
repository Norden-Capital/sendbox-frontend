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
  space,
  stripe,
  text,
} from "./kit"

/* Matte: a white sheet on pale green, paper collage, square dark green buttons. */

const canvas = "#edf2ea"
const white = "#ffffff"
const tint = "#f7faf6"
const green = "#103b05"
const leaf = "#194a07"
const quiet = "#5f7558"
const edge = "#d8e1d4"

const sheet = (top: number, bottom: number) =>
  ({ background: white, padding: [top, 40, bottom, 40] }) as const
const big = {
  size: 48,
  line: 1.02,
  spacing: -1.4,
  color: green,
} as const
const plain = { size: 14, line: 1.5, color: leaf } as const
const square = {
  background: green,
  color: "#fbfff9",
  size: 15,
  inside: [14, 20],
} as const

export const matteHero = stripe([
  row([column([image("matte-collage.jpg", "Torn green papers over a picture of clouds")])], {
    background: white,
    padding: 0,
  }),
  row(
    [
      column([
        text("What’s new this month", { level: "heading1", ...big }),
        text(
          "Faster search, shared folders and a help center that answers back. Here is everything we finished in the last four weeks.",
          { ...plain, padding: [18, 24, 34, 0] }
        ),
        button("See all changes", square),
      ]),
    ],
    sheet(64, 56)
  ),
])

const feature = (name: string, alt: string, title: string, words: string, more: string) =>
  column([
    image(name, alt),
    text(title, {
      level: "heading3",
      size: 15,
      line: 1.5,
      bold: true,
      color: green,
      padding: [20, 0, 6, 0],
    }),
    text(words, plain),
    text([{ text: more, link }], { ...plain, padding: [10, 0, 0, 0] }),
  ])

export const matteFeatures = stripe([
  row(
    [
      feature(
        "matte-paper.jpg",
        "A strip of torn paper over clouds",
        "Smarter search",
        "Results are sorted by what you mean, not only by what you typed.",
        "Read the update →"
      ),
      feature(
        "matte-cut.jpg",
        "Green and white paper cut-outs",
        "Shared folders",
        "Put a project in one place and decide who may change it.",
        "See how it works →"
      ),
    ],
    { ...sheet(8, 64), gap: 32 }
  ),
])

const item = (title: string, words: string) => [
  row(
    [
      column(
        [
          text([{ text: title, link, underline: false }], {
            level: "heading3",
            size: 20,
            line: 1.4,
            color: green,
          }),
          text(words, { ...plain, padding: [4, 0, 0, 0] }),
        ],
        { share: 11 }
      ),
      column([text("→", { size: 20, color: green, align: "right" })]),
    ],
    {
      background: tint,
      padding: [24, 40],
      align: "middle",
      onPhone: "keep",
    }
  ),
  row([column([line(edge)])], { background: tint, padding: [0, 40] }),
]

export const matteList = stripe([
  row(
    [
      column([
        text("Small things that\nadd up", { level: "heading2", ...big }),
        text(
          "Most of this list comes from your letters. Thank you for every one of them.",
          { ...plain, padding: [18, 24, 0, 0] }
        ),
      ]),
    ],
    { background: tint, padding: [72, 40, 32, 40] }
  ),
  ...item("New help center", "Step-by-step guides, and answers to the questions we hear most."),
  ...item("Clearer permissions", "Decide for each project who can look and who can edit."),
  ...item("Saved views", "Keep the filters you use every day and open them with one click."),
  row([column([space(72)])], { background: tint, padding: 0 }),
])

export const matteCta = stripe([
  row(
    [
      column([
        text("Take it with you", { level: "heading2", ...big, align: "center" }),
        text("All your work fits in your pocket. Open the app and look around.", {
          ...plain,
          align: "center",
          padding: [18, 0, 32, 0],
        }),
        button("Open the app", { ...square, align: "center" }),
        space(52),
        image("matte-phone.jpg", "A phone with a green paper collage on its screen", {
          width: 450,
          align: "center",
        }),
      ]),
    ],
    sheet(72, 0)
  ),
])

export const matteFooter = stripe([
  row([column([line(edge)])], { background: white, padding: 0 }),
  row(
    [
      column([
        text("One sentence about your company and what it does.", {
          size: 13,
          line: 1.5,
          color: quiet,
        }),
        social({ color: green, padding: [28, 0] }),
        text(address, { size: 12, line: 1.5, color: leaf }),
        text(
          ["You get this email because you signed up. ", { text: "Unsubscribe", link }],
          { size: 12, line: 1.5, color: leaf, padding: [16, 0, 0, 0] }
        ),
      ]),
    ],
    sheet(56, 56)
  ),
])

const edgeSpace = stripe([row([column([space(40)])], { padding: 0 })])

export const matteUpdate = email(canvas, [
  edgeSpace,
  matteHero,
  matteFeatures,
  matteList,
  matteCta,
  matteFooter,
  edgeSpace,
])

/* Short messages under a brush drawing */

const note = (
  drawing: string,
  title: string,
  words: string,
  action: string,
  small?: string
) =>
  stripe([
    row(
      [
        column([
          image(drawing, "", { width: 150 }),
          text(title, { level: "heading1", ...big, padding: [44, 0, 18, 0] }),
          text(words, { ...plain, padding: [0, 24, 32, 0] }),
          button(action, square),
          ...(small ? [text(small, { ...plain, size: 13, color: quiet, padding: [36, 60, 0, 0] })] : []),
        ]),
      ],
      sheet(72, 60)
    ),
  ])

export const matteNote = note(
  "matte-scribble.png",
  "Almost there",
  "Thank you for signing up. Please confirm that this is your address, and your account is ready.",
  "Confirm my address",
  "If you didn’t create an account, you can ignore this email."
)

export const matteActivation = email(canvas, [
  edgeSpace,
  matteNote,
  matteFooter,
  edgeSpace,
])

const sum = (name: string, amount: string, strong = false) => {
  const cell = {
    background: strong ? "#d0d9ca" : "#edf0ea",
    padding: [13, 14],
  } as const
  const look = { ...plain, color: green, bold: strong } as const
  return row(
    [
      column([text(name, look)], cell),
      column([text(amount, { ...look, align: "right" })], cell),
    ],
    { background: white, padding: [0, 40, 4, 40], gap: 0, onPhone: "keep" }
  )
}

export const matteSums = stripe([
  sum("Pro plan, April", "$29.00"),
  sum("Tax", "$2.32"),
  sum("Total", "$31.32", true),
  row([column([space(40)])], { background: white, padding: 0 }),
])

const next = (title: string, words: string, more: string) => [
  row(
    [
      column([
        text(title, { level: "heading3", size: 20, line: 1.4, color: green }),
        text(words, { ...plain, padding: [4, 0, 10, 0] }),
        text([{ text: more, link }], { ...plain, color: green }),
      ]),
    ],
    sheet(28, 28)
  ),
  row([column([line(edge)])], { background: white, padding: [0, 40] }),
]

export const matteNext = stripe([
  row(
    [column([text("What’s next", { level: "heading2", size: 32, line: 1.2, spacing: -0.6, color: green })])],
    sheet(24, 8)
  ),
  ...next("Set up your workspace", "Ten minutes, and everything looks the way you like it.", "Start the setup →"),
  ...next("Invite your team", "It is more fun together. Up to five people are part of your plan.", "Send invitations →"),
  row(
    [
      column([
        text(
          ["Need help? You find guides and answers in our ", { text: "help center", link }, "."],
          plain
        ),
      ]),
    ],
    sheet(36, 56)
  ),
])

export const matteReceipt = email(canvas, [
  edgeSpace,
  note(
    "matte-waves.png",
    "Thank you",
    "Your payment has arrived and your Pro plan is active. The next payment is on May 22. You can change or cancel your plan at any time.",
    "Manage my plan"
  ),
  matteSums,
  matteNext,
  matteFooter,
  edgeSpace,
])

/* The first week */

export const mattePapers = stripe([
  row([column([image("matte-papers.jpg", "Pieces of green and white paper")])], {
    background: "#fbfff9",
    padding: [32, 0, 0, 0],
  }),
  row(
    [
      column([
        text("Make something today", { level: "heading2", ...big, align: "center" }),
        text("Take a template, change three words, and show it to somebody.", {
          ...plain,
          align: "center",
          padding: [16, 0, 28, 0],
        }),
        button("See the templates", { ...square, align: "center" }),
      ]),
    ],
    { background: "#fbfff9", padding: [36, 40, 72, 40] }
  ),
])

export const matteWelcome = email(canvas, [
  edgeSpace,
  stripe([
    row([column([image("matte-collage.jpg", "Torn green papers over a picture of clouds")])], {
      background: white,
      padding: 0,
    }),
    row(
      [
        column([
          text("Good to have you", { level: "heading1", ...big }),
          text("Your account is ready. There is nothing you have to do, but here are three things that make the start easier.", {
            ...plain,
            padding: [18, 24, 34, 0],
          }),
          button("Open my account", square),
        ]),
      ],
      sheet(64, 64)
    ),
  ]),
  stripe([
    row(
      [column([text("Your first week", { level: "heading2", ...big })])],
      { background: tint, padding: [72, 40, 24, 40] }
    ),
    ...item("Complete your profile", "With a photo and a few words, people know who is writing."),
    ...item("Choose your notifications", "Decide what may ring, and what can wait."),
    ...item("Look at the templates", "Forty beginnings, so that you never start with an empty page."),
    row([column([space(72)])], { background: tint, padding: 0 }),
  ]),
  mattePapers,
  matteFooter,
  edgeSpace,
])

export const matteHeader = stripe([
  row(
    [
      column([image("logo-dark.png", "Your logo", { width: 115, link })]),
      column([
        button("Open the app", { ...square, size: 14, inside: [10, 16], align: "right" }),
      ]),
    ],
    { background: white, padding: [22, 40], align: "middle", onPhone: "keep" }
  ),
  row([column([line(edge)])], { background: white, padding: 0 }),
])

export const mattePraise = stripe([
  row(
    [
      column([
        text("“We used to have four apps for this. Now we have one, and a quiet afternoon.”", {
          size: 32,
          line: 1.2,
          spacing: -0.8,
          color: green,
          padding: [0, 0, 24, 0],
        }),
        text([{ text: "Robin Hale", bold: true, color: green }, "\nRuns a small print shop"], plain),
      ]),
    ],
    { background: "#dfe9da", padding: [64, 40] }
  ),
])

/* A footer in one line */

export const matteLineFooter = stripe([
  row(
    [
      column([image("logo-dark.png", "Your logo", { width: 115, link })]),
      column([social({ color: green, align: "right" })]),
    ],
    { background: "#dfe9da", padding: [36, 40, 28, 40], align: "middle", onPhone: "keep" }
  ),
  row([column([line("#b9cbb1")])], { background: "#dfe9da", padding: [0, 40] }),
  row(
    [
      column([
        text(
          ["123 Market Street, Floor 1, Your City, 94102\nYou get this email because you signed up. ", { text: "Unsubscribe", link }],
          { size: 12, line: 1.6, color: leaf }
        ),
      ]),
    ],
    { background: "#dfe9da", padding: [24, 40, 36, 40] }
  ),
])
