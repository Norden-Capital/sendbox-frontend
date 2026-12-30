import { passwordRule, usernameRule } from "@/components/auth/accountRules"
import { inTime } from "@/lib/words"

/** The words that several signed-in pages share. Each page has its own file. */
export const appCopy = {
  skip: "Skip to the page",
  sidebar: "Main",
  settings: "Settings",
  darkMode: "Dark mode",
  lightMode: "Light mode",
  close: "Close",
  signOut: {
    label: "Sign out",
    title: "Confirm sign out",
    text: "Are you sure you want to sign out?",
    yes: "Yes, sign out",
    cancel: "Cancel",
    leaving: "Signing out…",
  },
  removal: {
    title: "Confirm removal",
    yes: "Yes, remove",
    removing: "Removing…",
    cancel: "Cancel",
  },
  roles: { OWNER: "Owner", MEMBER: "Member" },
  news: { label: "Notifications", nothing: "Nothing new yet." },

  /** By field, then by the API's field code. */
  fields: {
    username: {
      REQUIRED: "Enter a username.",
      TOO_SHORT: `Use at least ${usernameRule.min} characters.`,
      TOO_LONG: `Use no more than ${usernameRule.max} characters.`,
      INVALID: "Use only letters, numbers, dots, dashes and underscores.",
      TAKEN: "This username is already taken. Choose another one.",
    },
    firstName: {
      TOO_LONG: "Use no more than 100 characters.",
      INVALID: "Write the name on one line.",
    },
    lastName: {
      TOO_LONG: "Use no more than 100 characters.",
      INVALID: "Write the name on one line.",
    },
    email: {
      REQUIRED: "Enter an email address.",
      INVALID: "Enter a full email address, like name@example.com.",
      TOO_LONG: "Enter a full email address, like name@example.com.",
    },
    currentPassword: {
      REQUIRED: "Enter your current password.",
      WRONG: "That isn't your current password. Try again.",
      TOO_LONG: "That isn't your current password. Try again.",
    },
    newPassword: {
      REQUIRED: `Use at least ${passwordRule.min} characters.`,
      TOO_SHORT: `Use at least ${passwordRule.min} characters.`,
      TOO_LONG: `Use no more than ${passwordRule.max} characters.`,
      SAME_AS_ACCOUNT: "Your password can't be your username or email.",
    },
    /** Checked on the page only: the API never sees the second one. */
    repeat: { MISMATCH: "These passwords don't match." },
    timeZone: { INVALID: "Choose a time zone from the list." },
  } as Record<string, Record<string, string>>,

  /** By the API's code, wherever something is saved or sent. */
  problems: {
    /** Behind the dialog that says the same. */
    UNAUTHORIZED: "You've been signed out. Sign in again to carry on.",
    TOO_MANY_ATTEMPTS: (seconds?: number) =>
      `Too many attempts. Try again ${inTime(seconds)}.`,
    TOO_SOON: (seconds?: number) =>
      `You just sent one. You can send another ${inTime(seconds)}.`,
    BUSY: "SENDBOX is very busy right now. Wait a moment, then try again.",
    UNREACHABLE:
      "SENDBOX isn't responding right now. Wait a minute, then try again.",
    TIMED_OUT:
      "SENDBOX isn't responding right now. Wait a minute, then try again.",
    NO_CONNECTION:
      "We couldn't reach SENDBOX. Check your connection and try again.",
    EMAIL_TAKEN: "This person already has an account.",
    INVITATION_PENDING:
      "This address already has an open invitation. You can find it in the list.",
    USER_OFF:
      "This person is turned off. Turn them on first, then send the link.",
    OWNER_PROTECTED: "The owner can't be turned off.",
    NOT_FOUND:
      "This isn't there any more. Close this and look at the list again.",
  } as Record<string, string | ((seconds?: number) => string)>,
  otherProblem:
    "Something went wrong on our side. Wait a moment, then try again.",

  denied: "You don't have access",
  sessionEnded: {
    title: "You've been signed out",
    text: "Your session has ended. Sign in again to carry on from this page. Changes you didn't save are gone.",
    textKept:
      "Your session has ended. Sign in again to carry on from this page. Your last changes are kept in this browser.",
    button: "Sign in",
  },
}
