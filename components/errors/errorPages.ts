import {
  ClockIcon,
  CloudCrossIcon,
  DangerIcon,
  DocumentUploadIcon,
  ElectricityIcon,
  type IconProps,
  Link2Icon,
  LockIcon,
  SecurityTimeIcon,
  Setting2Icon,
  SignpostIcon,
  TimerPauseIcon,
} from "@/components/icons/iconsax"

export type ErrorAction = {
  label: string
  /** `retry` opens the same address again, `back` the previous page. */
  to: "home" | "signIn" | "switchAccount" | "retry" | "back"
}

export type ErrorPageContent = {
  /** The faint text behind the message. */
  behind: string
  /**
   * Its left and right ink edges and its length, at 1000px in Segoe UI Semibold.
   * Other system fonts are stretched to the same length, so it always fits.
   */
  edges: [left: number, right: number]
  length: number
  icon: React.ComponentType<IconProps>
  title: string
  /** The second sentence starts a new line on wider screens. */
  text: [first: string, second?: string]
  action: ErrorAction
  secondAction?: ErrorAction
}

const home: ErrorAction = { label: "Back to home", to: "home" }
const retry: ErrorAction = { label: "Try again", to: "retry" }

// One export per page, so each page only carries its own words and icon.

export const pageNotFound: ErrorPageContent = {
  behind: "404",
  edges: [16, 1634],
  length: 1618,
  icon: SignpostIcon,
  title: "Page not found",
  text: [
    "This page doesn't exist or has moved.",
    "Check the address, or start again from home.",
  ],
  action: home,
}

export const somethingWentWrong: ErrorPageContent = {
  behind: "500",
  edges: [63, 1582],
  length: 1576,
  icon: DangerIcon,
  title: "Something went wrong",
  text: ["The problem is on our side.", "Wait a moment, then try again."],
  action: retry,
  secondAction: home,
}

export const unavailable: ErrorPageContent = {
  behind: "503",
  edges: [63, 1535],
  length: 1576,
  icon: ElectricityIcon,
  title: "SENDBOX is unavailable",
  text: [
    "SENDBOX isn't responding right now.",
    "Wait a minute, then try again.",
  ],
  action: retry,
}

export const maintenance: ErrorPageContent = {
  behind: "SOON",
  edges: [47, 2654],
  length: 2703,
  icon: Setting2Icon,
  title: "We'll be back soon",
  text: [
    "SENDBOX is closed for planned maintenance.",
    "Check again in a little while.",
  ],
  action: { label: "Check again", to: "retry" },
}

export const offline: ErrorPageContent = {
  behind: "OFF",
  edges: [31, 1667],
  length: 1671,
  icon: CloudCrossIcon,
  title: "You're offline",
  text: ["Check your internet connection, then try again."],
  action: retry,
}

export const sessionEnded: ErrorPageContent = {
  behind: "401",
  edges: [16, 1384],
  length: 1444,
  icon: SecurityTimeIcon,
  title: "Your session has ended",
  text: [
    "You were signed out to keep your account safe.",
    "Sign in to carry on.",
  ],
  action: { label: "Sign in", to: "signIn" },
}

export const noAccess: ErrorPageContent = {
  behind: "403",
  edges: [16, 1556],
  length: 1597,
  icon: LockIcon,
  title: "You don't have access",
  text: [
    "Your account can't open this page.",
    "Ask the person who manages SENDBOX for you.",
  ],
  action: home,
  secondAction: { label: "Use another account", to: "switchAccount" },
}

export const tooManyAttempts: ErrorPageContent = {
  behind: "429",
  edges: [16, 1587],
  length: 1599,
  icon: TimerPauseIcon,
  title: "Too many attempts",
  text: [
    "We've paused this for a short time to keep accounts safe.",
    "You can use it again in a few minutes.",
  ],
  action: home,
}

export const linkGone: ErrorPageContent = {
  behind: "410",
  edges: [16, 1450],
  length: 1444,
  icon: Link2Icon,
  title: "This link no longer works",
  text: [
    "It has expired or was already used.",
    "Ask the person who sent it for a new one.",
  ],
  action: home,
}

export const tookTooLong: ErrorPageContent = {
  behind: "504",
  edges: [63, 1613],
  length: 1597,
  icon: ClockIcon,
  title: "This is taking too long",
  text: [
    "SENDBOX didn't answer in time.",
    "If you were saving something, check it's there first.",
  ],
  action: retry,
  secondAction: home,
}

export const fileTooLarge: ErrorPageContent = {
  behind: "413",
  edges: [16, 1403],
  length: 1444,
  icon: DocumentUploadIcon,
  title: "This file is too large",
  text: ["Go back and choose a smaller file, or make this one smaller first."],
  action: { label: "Go back", to: "back" },
}
