import { passwordRule, usernameRule } from "./accountRules"

/** "in 40 seconds", "in 15 minutes" */
function inTime(seconds = 60) {
  const [count, unit] =
    seconds <= 90
      ? [Math.max(1, Math.ceil(seconds)), "second"]
      : [Math.ceil(seconds / 60), "minute"]
  return `in ${count} ${unit}${count === 1 ? "" : "s"}`
}

/** Every word on the sign-in, password and invitation screens. */
export const authCopy = {
  panel: {
    label: "About SENDBOX",
    headline: ["A Home For Every", "Email You Design"],
    text: "Sign in to create emails, save them as templates and use them again.",
  },
  legal: {
    signIn: "By signing in you agree to our",
    createAccount: "By creating an account you agree to our",
    other: "Read our",
    terms: "license terms",
    and: "and",
    privacy: "privacy policy",
  },

  email: {
    label: "Email",
    placeholder: "name@example.com",
    missing: "Enter your email address.",
    incomplete: "Enter a full email address, like name@example.com.",
  },
  /** Wherever something is sent. Without a connection, each form has its own words. */
  problems: {
    tooManyAttempts: (seconds?: number) =>
      `Too many attempts. Try again ${inTime(seconds)}.`,
    tooSoon: (seconds?: number) =>
      `You just asked for an email. You can ask again ${inTime(seconds)}.`,
    busy: "SENDBOX is very busy right now. Wait a moment, then try again.",
    notResponding:
      "SENDBOX isn't responding right now. Wait a minute, then try again.",
    other: "Something went wrong on our side. Wait a moment, then try again.",
  },
  showPassword: "Show password",
  /** Screen readers hear where it leads. */
  back: { text: "Go back", name: "Go back to sign in" },

  signIn: {
    /** In the browser tab. */
    title: "Sign in",
    heading: "Good to see you again",
    lead: "Sign in to pick up where you left off.",
    identifier: "Email or username",
    identifierPlaceholder: "Enter your email or username",
    identifierMissing: "Enter your email or username.",
    identifierWrong: "Enter a valid email or username.",
    password: "Password",
    passwordPlaceholder: "Enter your password",
    passwordMissing: "Enter your password.",
    button: "Sign in",
    busy: "Signing in…",
    forgot: "Forgot password?",
    noAccount: "Don't have an account? Ask your admin to invite you.",
    wrong: "Those sign-in details don't match.\nCheck both and try again.",
    /** Below it from the third wrong try. The numbers are the backend's. */
    pauseHint: "After 5 wrong tries, sign-in pauses for 15 minutes.",
    noConnection:
      "We couldn't sign you in. Check your connection and try again.",
  },
  forgotPassword: {
    title: "Reset your password",
    lead: "Enter your email and we'll send you a link to choose a new one.",
    button: "Send reset link",
    busy: "Sending…",
    noConnection:
      "We couldn't send the link. Check your connection and try again.",
  },
  checkInbox: {
    title: "Check your inbox",
    lead: [
      "If there's a SENDBOX account for ",
      ", a reset link is on its way. If you can't see it in a few minutes, look in your spam folder.",
    ],
    button: "Send again",
    busy: "Sending…",
    sent: "Sent again",
    another: "Use another email",
  },
  /** Wherever a password is chosen. */
  newPassword: {
    repeatPlaceholder: "Enter it again",
    rule: `At least ${passwordRule.min} characters`,
    ruleDone: ", done",
    short: `Use at least ${passwordRule.min} characters.`,
    mismatch: "These passwords don't match.",
    long: `Use no more than ${passwordRule.max} characters.`,
    sameAsAccount: "Your password can't be your username or email.",
  },
  choosePassword: {
    title: "Choose a new password",
    lead: "You'll use it the next time you sign in.",
    password: "New password",
    passwordPlaceholder: "Enter a new password",
    repeat: "Repeat new password",
    button: "Save new password",
    busy: "Saving…",
    noConnection:
      "We couldn't save your password. Check your connection and try again.",
    /** On the sign-in page. */
    done: "Your password was changed. Sign in with the new one.",
  },
  linkExpired: {
    title: "This link no longer works",
    lead: "It has expired or was already used. Ask for a new one to reset your password.",
    /** While nobody can ask for one, see lib/settings.ts. */
    leadClosed:
      "It has expired or was already used. Ask your admin for a new one.",
    button: "Get a new link",
  },
  /** While and after looking at the link from an email. */
  linkCheck: {
    busy: "Checking your link…",
    title: "We couldn't check your link",
    noConnection: "Check your connection and try again.",
    button: "Try again",
  },

  acceptInvite: {
    title: "Set up your account",
    /** Followed by the invited email. */
    lead: "Choose a username and password for",
    username: "Username",
    usernamePlaceholder: "Choose a username",
    usernameRule: `${usernameRule.min} to ${usernameRule.max} letters, numbers, dots, dashes or underscores`,
    usernameMissing: "Enter a username.",
    usernameShort: `Use at least ${usernameRule.min} characters.`,
    usernameLong: `Use no more than ${usernameRule.max} characters.`,
    usernameCharacters:
      "Use only letters, numbers, dots, dashes and underscores.",
    usernameTaken: "This username is already taken. Choose another one.",
    password: "Password",
    passwordPlaceholder: "Enter a password",
    repeat: "Repeat password",
    button: "Create account",
    busy: "Creating account…",
    noConnection:
      "We couldn't create your account. Check your connection and try again.",
    /** On the sign-in page. */
    done: "Your account is ready. Sign in to start.",
  },
  signedIn: {
    title: "You're signed in",
    button: "Sign out",
    busy: "Signing out…",
    noConnection:
      "We couldn't sign you out. Check your connection and try again.",
  },
  invitationExpired: {
    title: "This invitation no longer works",
    lead: "It has expired or was already used. Ask your admin to send you a new one.",
  },
} as const
