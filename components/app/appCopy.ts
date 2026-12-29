import { passwordRule, usernameRule } from "@/components/auth/accountRules"
import { inTime } from "@/lib/words"

/** The words that several signed-in pages share. Each page has its own file. */
export const appCopy = {
  frame: {
    skip: "Skip to the page",
    main: "Main",
    you: "You",
    menu: "Menu",
    hideMenu: "Hide menu",
    showMenu: "Show menu",
    back: "Go back",
    path: "Where you are",
    info: "Info",
    manage: "Manage",
    users: "Users",
    activity: "Activity log",
    account: "My account",
    signOut: "Sign out",
    signingOut: "Signing out…",
  },
  buttons: {
    cancel: "Cancel",
    close: "Close",
    tryAgain: "Try again",
    previous: "Previous",
    next: "Next",
  },
  actions: "Actions",
  actionsFor: (name: string) => `Actions for ${name}`,
  range: (from: number, to: number, of: number) => `${from} to ${to} of ${of}`,
  showPassword: "Show password",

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

  failedText: "Wait a moment, then try again.",
  denied: {
    title: "You don't have access",
    text: "Only the owner can open this page. Everything about your own account is in My account.",
    button: "Go to My account",
  },
  sessionEnded: {
    title: "You've been signed out",
    text: "Your session has ended. Sign in again to carry on from this page. Changes you didn't save are gone.",
    button: "Sign in",
  },
}
