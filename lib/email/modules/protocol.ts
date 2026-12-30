import type { Container, Structure } from "../model"
import {
  address,
  button,
  column,
  email,
  image,
  line,
  link,
  menu,
  row,
  social,
  stripe,
  text,
} from "./kit"

/* Protocol: black, large capitals, grainy pictures in black and white. */

const night = "#212121"
const black = "#131313"
const white = "#ffffff"
const soft = "#c4c4c4"
const quiet = "#919191"
const edge = "#333333"

const strip = (
  containers: Container[],
  top: number,
  bottom: number,
  more: Partial<Structure> = {}
) => row(containers, { background: black, padding: [top, 24, bottom, 24], ...more })
const loud = { bold: true, color: white, line: 1.04 } as const
const small = { size: 14, line: 1.5, spacing: 0.2, color: soft } as const
const plate = {
  background: white,
  color: black,
  size: 15,
  inside: [14, 20],
} as const

export const protocolHeader = stripe([
  strip([column([image("logo-light.png", "Your logo", { width: 115, link })])], 26, 26),
])

export const protocolHero = stripe([
  strip(
    [
      column([
        image("protocol-road.png", "A mountain road under clouds, with a list of options in front"),
      ]),
    ],
    0,
    0
  ),
  strip(
    [
      column([
        text("MEET A NEW WAY TO MANAGE WORK", {
          level: "heading1",
          ...loud,
          size: 52,
          spacing: -1.8,
        }),
        text(
          "Smart Lists sort your day before you open it. Less planning, fewer tabs, and a clear next step for everyone.",
          { ...small, padding: [30, 24, 34, 0] }
        ),
        button("Try Smart Lists", plate),
      ]),
    ],
    48,
    56
  ),
])

export const protocolFeature = stripe([
  strip(
    [
      column([
        text("SORTED BEFORE YOU START", {
          level: "heading2",
          ...loud,
          size: 30,
          spacing: -0.6,
          padding: [0, 0, 36, 0],
        }),
        image("protocol-light.png", "White light breaking through dark smoke"),
        text("What matters comes first", {
          level: "heading3",
          size: 20,
          bold: true,
          color: white,
          padding: [28, 0, 10, 0],
        }),
        text("Every task gets its place by date and weight. You can still move it, of course.", small),
        text([{ text: "See how it works", link }], {
          size: 15,
          color: white,
          padding: [12, 0, 0, 0],
        }),
      ]),
    ],
    40,
    24
  ),
])

const beside = (name: string, alt: string, title: string, words: string) =>
  strip(
    [
      column([image(name, alt)]),
      column([
        text(title, { level: "heading3", size: 20, bold: true, color: white }),
        text(words, { ...small, padding: [10, 0, 0, 0] }),
      ]),
    ],
    24,
    24,
    { gap: 24, align: "middle" }
  )

export const protocolList = stripe([
  beside(
    "protocol-list.png",
    "A list with one option chosen",
    "Less to do by hand",
    "Status updates write themselves while you get on with the work."
  ),
  beside(
    "protocol-tags.png",
    "Small labels over a valley",
    "Clear focus",
    "One look tells you what is next, and what can wait until tomorrow."
  ),
  beside(
    "protocol-wave.png",
    "A bright wave in the dark",
    "Everyone on the same page",
    "When plans change, the whole team sees it at the same moment."
  ),
])

export const protocolQuote = stripe([
  strip(
    [
      column(
        [
          text("“I know what to do next without thinking about it.”", {
            size: 20,
            line: 1.4,
            color: white,
            align: "center",
          }),
          text("Alex Morgan, product designer", {
            ...small,
            size: 13,
            align: "center",
            padding: [16, 0, 0, 0],
          }),
        ],
        { border: { width: 1, color: edge }, padding: [64, 32] }
      ),
    ],
    40,
    0
  ),
])

export const protocolCta = stripe([
  strip(
    [
      column([
        text("TRY IT TODAY", {
          level: "heading2",
          ...loud,
          size: 30,
          spacing: -0.6,
        }),
        text("Smart Lists are part of every plan. There is nothing to install.", {
          ...small,
          padding: [16, 0, 28, 0],
        }),
        button("Try Smart Lists", plate),
      ]),
    ],
    64,
    64
  ),
])

export const protocolFooter = stripe([
  row([column([line(edge)])], { background: black, padding: 0 }),
  strip(
    [
      column([
        text("One sentence about your company and what it does.", {
          size: 13,
          line: 1.5,
          color: soft,
        }),
        social({ color: white, padding: [28, 0] }),
        text(address, { size: 12, line: 1.5, color: quiet }),
        text(
          ["You get this email because you signed up. ", { text: "Unsubscribe", link, color: soft }],
          { size: 12, line: 1.5, color: quiet, padding: [16, 0, 0, 0] }
        ),
      ]),
    ],
    56,
    64
  ),
])

export const protocolLaunch = email(night, [
  protocolHeader,
  protocolHero,
  protocolFeature,
  protocolList,
  protocolQuote,
  protocolCta,
  protocolFooter,
])

/* The letter of the month */

const paragraph = { ...small, size: 15, padding: [0, 0, 16, 0] } as const

export const protocolLetterHero = stripe([
  strip([column([image("protocol-wave-wide.png", "White smoke moving through the dark")])], 0, 0),
  strip(
    [
      column([
        text("THE WORK BEHIND THE WORK", {
          level: "heading1",
          ...loud,
          size: 52,
          spacing: -1.8,
          padding: [0, 0, 32, 0],
        }),
        text("Hello from the whole team.", paragraph),
        text("This month we made very little that you can see, and a lot that you can feel. Pages open in half the time. The search finds what you meant. Nothing jumps while it loads.", paragraph),
        text("None of this makes a good headline. But small things are what a long day is made of, and we would like yours to be a little shorter.", paragraph),
      ]),
    ],
    48,
    40
  ),
])

export const protocolStatement = stripe([
  strip(
    [
      column([
        text(
          [
            { text: "Half the waiting, on every page. ", color: white },
            "We measured each one on an old phone with a bad connection, and we didn’t stop until it felt quick there too.",
          ],
          { size: 24, line: 1.25, bold: true, spacing: -0.4, color: quiet, padding: [0, 24, 0, 0] }
        ),
      ]),
    ],
    40,
    40
  ),
])

const article = (name: string, alt: string, title: string, words: string) =>
  column([
    image(name, alt, { link }),
    text(title, {
      level: "heading3",
      size: 20,
      bold: true,
      color: white,
      padding: [22, 0, 8, 0],
    }),
    text(words, small),
    text([{ text: "Read more", link }], { size: 15, color: white, padding: [12, 0, 0, 0] }),
  ])

export const protocolArticles = stripe([
  strip(
    [
      column([
        text("READ MORE ON OUR BLOG", {
          level: "heading2",
          ...loud,
          size: 30,
          spacing: -0.6,
        }),
      ]),
    ],
    32,
    32
  ),
  strip(
    [
      article(
        "protocol-list.png",
        "A list with one option chosen",
        "Fewer choices, better days",
        "Why we took eleven settings away, and nobody missed them."
      ),
      article(
        "protocol-tags.png",
        "Small labels over a valley",
        "How we name things",
        "Good labels are short, honest, and boring. A small guide."
      ),
    ],
    0,
    64,
    { gap: 24 }
  ),
])

export const protocolMonth = email(night, [
  protocolHeader,
  protocolLetterHero,
  protocolStatement,
  protocolArticles,
  protocolFooter,
])

/* A new member */

const task = (title: string, words: string, more: string) => [
  strip(
    [
      column([
        text(title, { level: "heading3", size: 20, bold: true, color: white }),
        text(words, { ...small, padding: [10, 0, 12, 0] }),
        text([{ text: more, link }], { size: 15, color: white }),
      ]),
    ],
    32,
    32
  ),
  strip([column([line(edge)])], 0, 0),
]

export const protocolTasks = stripe([
  strip(
    [column([text("GET STARTED", { level: "heading2", ...loud, size: 30, spacing: -0.6 })])],
    40,
    8
  ),
  ...task("Set up your workspace", "A name, a color, a first list. It takes about ten minutes.", "Start the setup"),
  ...task("Invite your team", "Up to ten people are part of your plan.", "Send invitations"),
  strip(
    [
      column([
        text(["Need help? Write to us, or look into the ", { text: "help center", link, color: white }, "."], small),
      ]),
    ],
    36,
    64
  ),
])

export const protocolMember = email(night, [
  protocolHeader,
  stripe([
    strip([column([image("protocol-wave-wide.png", "White smoke moving through the dark")])], 0, 0),
    strip(
      [
        column([
          text("WELCOME TO PRO", {
            level: "heading1",
            ...loud,
            size: 52,
            spacing: -1.8,
            padding: [0, 0, 28, 0],
          }),
          text(
            ["Thank you for your trust. Your payment has arrived, and the next one is on ", { text: "April 22", bold: true, color: white }, ". You can change or cancel your plan at any time."],
            { ...paragraph, padding: [0, 24, 34, 0] }
          ),
          button("Open my workspace", plate),
        ]),
      ],
      48,
      48
    ),
  ]),
  protocolTasks,
  protocolFooter,
])

export const protocolMenu = stripe([
  strip(
    [
      column([image("logo-light.png", "Your logo", { width: 115, link })]),
      column([menu(["News", "Prices", "Help"], { size: 14, color: white, gap: 20, align: "right" })], {
        share: 1.4,
      }),
    ],
    28,
    28,
    { align: "middle", onPhone: "keep" }
  ),
])

/* A footer with many links */

const links = (title: string, names: string[]) =>
  column([
    text(title, { size: 13, line: 1.5, bold: true, color: white, padding: [0, 0, 10, 0] }),
    ...names.map((name) =>
      text([{ text: name, link, underline: false }], {
        size: 14,
        line: 1.5,
        color: soft,
        padding: [0, 0, 8, 0],
      })
    ),
  ])

export const protocolLinksFooter = stripe([
  strip(
    [
      column(
        [
          image("logo-light.png", "Your logo", { width: 115, link }),
          text("One sentence about your company and what it does.", {
            ...small,
            size: 13,
            padding: [18, 24, 0, 0],
          }),
        ],
        { share: 1.8 }
      ),
      links("Product", ["What’s new", "Prices", "Templates"]),
      links("Company", ["About us", "Blog", "Jobs"]),
    ],
    56,
    40,
    { gap: 20 }
  ),
  strip([column([line(edge)])], 0, 0),
  strip(
    [
      column([text(address, { size: 12, line: 1.5, color: quiet })]),
      column([
        text(["You signed up for this email.\n", { text: "Unsubscribe", link, color: soft }], {
          size: 12,
          line: 1.5,
          color: quiet,
        }),
      ]),
    ],
    24,
    48,
    { gap: 20 }
  ),
])
