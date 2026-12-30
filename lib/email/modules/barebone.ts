import {
  address,
  button,
  column,
  email,
  image,
  link,
  row,
  social,
  space,
  stripe,
  text,
} from "./kit"

/* Barebone: grey cards on a white sheet, black buttons, a lot of calm. */

const grey = "#f3f4f6"
const white = "#ffffff"
const ink = "#14171e"
const soft = "#43454b"
const quiet = "#6b6d71"

const sheet = (top: number, bottom = 0) =>
  ({ background: white, padding: [top, 24, bottom, 24] }) as const
const card = { background: grey, radius: 10 } as const
const dark = {
  background: ink,
  color: white,
  size: 16,
  radius: 8,
  inside: [16, 28],
  bold: false,
} as const

const header = (words: string) => stripe([
  row(
    [
      column([image("logo-dark.png", "Your logo", { width: 105, link })]),
      column([
        text(words, {
          size: 13,
          color: quiet,
          align: "right",
        }),
      ]),
    ],
    { background: white, padding: [26, 46, 14, 46], align: "middle", onPhone: "keep" }
  ),
])

export const bareboneHeader = header("Welcome")

export const bareboneWelcomeHero = stripe([
  row(
    [
      column(
        [
          image("barebone-sphere.jpg", "A white sphere on a grey background", {
            radius: 12,
          }),
          space(40),
          text("Thanks for joining us", {
            size: 13,
            color: quiet,
            align: "center",
          }),
          text("Welcome aboard", {
            level: "heading1",
            size: 40,
            line: 1.1,
            bold: true,
            spacing: -0.8,
            color: ink,
            align: "center",
            padding: [20, 0, 22, 0],
          }),
          text(
            "You’re all set. Open your dashboard to look around, connect a few tools, and invite your team when you’re ready.",
            { size: 16, line: 1.5, color: soft, align: "center", padding: [0, 20] }
          ),
          button("Open dashboard", {
            ...dark,
            align: "center",
            padding: [34, 0, 0, 0],
          }),
        ],
        { ...card, padding: [20, 20, 56, 20] }
      ),
    ],
    sheet(0)
  ),
])

const step = (number: string, title: string, words: string) =>
  column(
    [
      text(number, { size: 13, bold: true, color: quiet }),
      text(title, {
        level: "heading3",
        size: 16,
        line: 1.5,
        bold: true,
        color: ink,
        padding: [14, 0, 4, 0],
      }),
      text(words, { size: 15, line: 1.5, color: soft }),
    ],
    { ...card, padding: [24, 24, 28, 24] }
  )

export const bareboneSteps = stripe([
  row(
    [
      column([
        text("Getting started", {
          level: "heading2",
          size: 32,
          bold: true,
          spacing: -0.64,
          color: ink,
          align: "center",
        }),
      ]),
    ],
    sheet(64, 32)
  ),
  row(
    [
      step("1", "Set up your profile", "Add your name and a photo, so that everyone knows who they are working with."),
      step("2", "Invite your team", "Bring in the people you work with and choose what each of them can see."),
    ],
    { ...sheet(0), gap: 12 }
  ),
  row(
    [
      step("3", "Connect your tools", "Link the calendar and the other apps you already use every single day."),
      step("4", "Start a first project", "Pick a template and have something to show in ten minutes."),
    ],
    { ...sheet(12), gap: 12 }
  ),
])

const feature = (name: string, alt: string, title: string, words: string) =>
  column(
    [
      image(name, alt, { radius: 8 }),
      text(title, {
        level: "heading3",
        size: 16,
        line: 1.5,
        bold: true,
        color: ink,
        padding: [22, 12, 4, 12],
      }),
      text(words, { size: 15, line: 1.5, color: soft, padding: [0, 12] }),
      text([{ text: "Learn more", link }], {
        size: 15,
        color: ink,
        padding: [12, 12, 0, 12],
      }),
    ],
    { ...card, padding: [12, 12, 28, 12] }
  )

export const bareboneFeatures = stripe([
  row(
    [
      column([
        text("Made for the way you work", {
          level: "heading2",
          size: 32,
          bold: true,
          spacing: -0.64,
          color: ink,
          align: "center",
        }),
      ]),
    ],
    sheet(64, 32)
  ),
  row(
    [
      feature(
        "barebone-balls.jpg",
        "Three white spheres of different sizes",
        "Team workspaces",
        "Roles and guests, so that the right people see the right work at the right time."
      ),
      feature(
        "barebone-cube.jpg",
        "A white cube",
        "Everything in one place",
        "Files, tasks and notes side by side, without jumping between tabs."
      ),
    ],
    { ...sheet(0), gap: 12 }
  ),
])

export const bareboneCta = stripe([
  row(
    [
      column(
        [
          image("mark-tile.png", "", { width: 56, align: "center" }),
          text("Ready when you are.\nYour first project takes ten minutes.", {
            level: "heading2",
            size: 28,
            line: 1.3,
            bold: true,
            spacing: -0.4,
            color: soft,
            align: "center",
            padding: [30, 0, 32, 0],
          }),
          button("Go to dashboard", { ...dark, align: "center" }),
        ],
        { ...card, padding: [56, 24] }
      ),
    ],
    sheet(12)
  ),
])

export const bareboneFooter = stripe([
  row(
    [
      column([
        text("One sentence about your company and what it does.", {
          size: 13,
          line: 1.5,
          color: quiet,
          align: "center",
          padding: [0, 0, 28, 0],
        }),
        social({ color: ink, align: "center" }),
        text(address, {
          size: 12,
          line: 1.5,
          color: quiet,
          align: "center",
          padding: [28, 0, 18, 0],
        }),
        text(
          [
            "You get this email because you signed up.\n",
            { text: "Unsubscribe", link },
          ],
          { size: 12, line: 1.5, color: quiet, align: "center" }
        ),
      ]),
    ],
    { background: white, padding: [44, 140, 56, 140] }
  ),
])

export const bareboneWelcome = email(grey, [
  bareboneHeader,
  bareboneWelcomeHero,
  bareboneSteps,
  bareboneFeatures,
  bareboneCta,
  bareboneFooter,
])

/* Release notes */

const news = (name: string, alt: string, title: string, words: string) =>
  column(
    [
      image(name, alt, { radius: 12 }),
      text(title, {
        level: "heading2",
        size: 24,
        bold: true,
        spacing: -0.3,
        color: ink,
        padding: [32, 12, 10, 12],
      }),
      text(words, { size: 16, line: 1.5, color: soft, padding: [0, 12] }),
      button("Try it out", { ...dark, inside: [14, 24], padding: [26, 12, 0, 12] }),
    ],
    { ...card, padding: [20, 20, 40, 20] }
  )

export const bareboneTextHero = stripe([
  row(
    [
      column(
        [
          text("What’s new", { size: 13, color: quiet, align: "center" }),
          text("Release notes", {
            level: "heading1",
            size: 40,
            line: 1.1,
            bold: true,
            spacing: -0.8,
            color: ink,
            align: "center",
            padding: [18, 0, 20, 0],
          }),
          text("One big thing first, and then three small ones.", {
            size: 16,
            line: 1.5,
            color: soft,
            align: "center",
          }),
        ],
        { ...card, padding: [64, 40] }
      ),
    ],
    sheet(0)
  ),
])

export const bareboneNews = stripe([
  row(
    [
      news(
        "barebone-sphere.jpg",
        "A white sphere on a grey background",
        "One place for every file",
        "Drop a file anywhere and find it again with one search. Old versions are kept for a year."
      ),
    ],
    sheet(12)
  ),
])

const thumb = (name: string, alt: string, title: string, words: string) =>
  row(
    [
      column([image(name, alt, { radius: 10 })]),
      column(
        [
          text(title, { level: "heading3", size: 16, line: 1.5, bold: true, color: ink }),
          text(words, { size: 15, line: 1.5, color: soft, padding: [4, 0, 8, 0] }),
          text([{ text: "Read more", link }], { size: 15, color: ink }),
        ],
        { share: 3.4 }
      ),
    ],
    { background: white, padding: [16, 36], gap: 24, align: "middle", onPhone: "keep" }
  )

export const bareboneList = stripe([
  row(
    [
      column([
        text("Also new", {
          level: "heading2",
          size: 32,
          bold: true,
          spacing: -0.64,
          color: ink,
        }),
      ]),
    ],
    { background: white, padding: [52, 36, 20, 36] }
  ),
  thumb("barebone-ring.jpg", "A white ring", "Repeating tasks", "Set it once. It comes back every week, every month, or on the days you choose."),
  thumb("barebone-steps.jpg", "Three white steps", "Progress at a glance", "Every project now shows how far it is and what is missing."),
  thumb("barebone-cube.jpg", "A white cube", "Lighter on your battery", "The app does less in the background, so your phone lasts longer."),
  row([column([space(28)])], { background: white, padding: 0 }),
])

export const bareboneReleaseNotes = email(grey, [
  header("March"),
  bareboneTextHero,
  bareboneNews,
  bareboneList,
  bareboneCta,
  bareboneFooter,
])

/* Short messages: one card, one button */

const message = (
  title: string,
  words: string,
  action: string,
  small: string
) =>
  stripe([
    row(
      [
        column(
          [
            image("mark-dark.png", "", { width: 40, align: "center" }),
            text(title, {
              level: "heading1",
              size: 28,
              line: 1.2,
              bold: true,
              spacing: -0.4,
              color: ink,
              align: "center",
              padding: [30, 0, 16, 0],
            }),
            text(words, { size: 16, line: 1.5, color: soft, align: "center" }),
            button(action, { ...dark, align: "center", padding: [30, 0] }),
            text(small, { size: 13, line: 1.5, color: quiet, align: "center" }),
          ],
          { ...card, padding: [60, 40] }
        ),
      ],
      sheet(0)
    ),
  ])

export const bareboneMessage = message(
  "Reset your password",
  "Somebody asked for a new password for your account. If it was you, choose one here.",
  "Choose a new password",
  "The button works for one hour. If you didn’t ask for this, you can ignore this email. Your password stays as it is."
)

export const barebonePassword = email(grey, [
  header("Your account"),
  bareboneMessage,
  bareboneFooter,
])

export const bareboneSubscribed = email(grey, [
  header("Your plan"),
  message(
    "You’re subscribed",
    "Thank you for choosing the Pro plan. Everything in it is ready for you now.\n\nYou pay $29 each month. The next payment is on April 22. You can change or cancel your plan at any time.",
    "Manage my plan",
    "Questions about a bill? Answer this email and a person will help you."
  ),
  bareboneFooter,
])

/* A letter without pictures */

const paragraph = { size: 16, line: 1.55, color: soft, padding: [0, 0, 18, 0] } as const

export const bareboneLetterBody = stripe([
  row(
    [
      column(
        [
          text("A quick note", {
            level: "heading1",
            size: 28,
            line: 1.2,
            bold: true,
            spacing: -0.4,
            color: ink,
            padding: [0, 0, 28, 0],
          }),
          text("Hello,", paragraph),
          text("a year ago you were one of the first hundred people to try what we make. Today there are a few thousand, and most of what they like started with a letter like yours.", paragraph),
          text("So here is a small question: what is the one thing you would change? Just answer this email. We read everything, and we write back.", paragraph),
          text("If you would like to look at what is new first, it is all in your account.", paragraph),
          text([{ text: "Open your account", link }], { ...paragraph, color: ink }),
          text("Thank you,\nAlex and the team", { size: 16, line: 1.55, color: ink, padding: [8, 0, 0, 0] }),
        ],
        { ...card, padding: [52, 40] }
      ),
    ],
    sheet(0)
  ),
])

export const bareboneLetter = email(grey, [
  header("Letter"),
  bareboneLetterBody,
  bareboneFooter,
])

/* Sections that are in none of the emails above */

const number = (figure: string, words: string) =>
  column(
    [
      text(figure, {
        size: 34,
        line: 1.1,
        bold: true,
        spacing: -1,
        color: ink,
        align: "center",
      }),
      text(words, { size: 14, line: 1.45, color: soft, align: "center", padding: [8, 0, 0, 0] }),
    ],
    { ...card, padding: [32, 12] }
  )

export const bareboneNumbers = stripe([
  row(
    [
      column([
        text("A year in three numbers", {
          level: "heading2",
          size: 28,
          line: 1.25,
          bold: true,
          spacing: -0.4,
          color: ink,
          align: "center",
        }),
      ]),
    ],
    sheet(56, 28)
  ),
  row(
    [
      number("4,200", "teams work\nwith us"),
      number("98%", "of letters answered\nwithin a day"),
      number("12 min", "saved per person\nevery day"),
    ],
    { ...sheet(0, 56), gap: 12 }
  ),
])

export const bareboneProduct = stripe([
  row(
    [
      column([image("barebone-sphere-square.jpg", "A white sphere", { radius: 10, link })]),
      column([
        text("Table lamp", {
          level: "heading3",
          size: 24,
          bold: true,
          spacing: -0.3,
          color: ink,
        }),
        text("Warm light and one button. It charges in an hour and shines for three evenings.", {
          size: 15,
          line: 1.5,
          color: soft,
          padding: [10, 0, 14, 0],
        }),
        text(["$68.00 ", { text: "$85.00", struck: true, color: quiet, bold: false }], {
          size: 18,
          bold: true,
          color: ink,
          padding: [0, 0, 20, 0],
        }),
        button("Buy now", { ...dark, inside: [13, 24], size: 15 }),
      ]),
    ],
    { background: white, padding: [48, 36], gap: 32, align: "middle" }
  ),
])
