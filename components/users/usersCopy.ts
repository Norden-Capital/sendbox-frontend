import type { QuestionWords } from "@/components/app/question"
import { count } from "@/lib/words"

/** Every word on the Users page. What goes wrong with a field is in appCopy.ts. */
export const usersCopy = {
  title: "Users",
  search: "Search by name or email",
  filter: "Who is shown",
  shows: {
    everybody: "Everybody",
    active: "Active",
    off: "Turned off",
    invited: "Invited",
  },

  person: {
    off: "Turned off",
    signedIn: (when: string) => `Signed in ${when}`,
    neverSignedIn: "Has not signed in yet",
    turnOver: "Turn over",
    turnBack: "Turn back",
    edit: "Edit details",
    signOut: "Sign out everywhere",
    signedOut: "Signed out",
    reset: "Send password reset",
    resetSent: "Reset email sent",
    resetFailed: "Not sent. Try again",
    wait: (seconds: number) => `Wait ${count(seconds, "second")}`,
    turnOff: "Turn off",
    turnOn: "Turn on",
    turningOn: "Turning on…",
  },
  sending: "Sending…",

  edit: {
    username: "Username",
    firstName: "First name",
    lastName: "Last name",
    save: "Save",
    saving: "Saving…",
    cancel: "Cancel",
  },

  invite: {
    title: "Invite somebody",
    email: "Email address",
    placeholder: "name@example.com",
    send: "Send the invitation",
    sent: "Invitation sent",
    works: "The link works for 7 days.",
    notSent: "This email could not be sent.",
    again: "Send again",
    pending: "This email already has an invitation.",
  },

  invitation: {
    invited: (day: string) => `Invited ${day}.`,
    worksDays: (days: number) => `The link works for ${count(days, "more day")}.`,
    worksHours: (hours: number) =>
      hours > 0
        ? `The link works for ${count(hours, "more hour")}.`
        : "The link ends within an hour.",
    ended: "The link has ended.",
    notSent: "The email could not be sent.",
    sentAgain: "Sent again just now.",
    again: "Send again",
    cancel: "Cancel",
    gone: "This invitation isn’t there any more. It was accepted or cancelled.",
  },

  nobody: {
    title: "Nobody found",
    text: (search: string) => `No name or email has “${search}”.`,
    showAll: "Show everybody",
    off: "Nobody is turned off",
  },
  problem: "We couldn’t load the users",
  restProblem: "We couldn’t load the rest",
  again: "Try again",

  questions: {
    turnOff: {
      title: "Confirm turning off",
      text: (name: string) =>
        `Are you sure you want to turn off ${name}? They are signed out at once and can’t sign in until you turn them on again.`,
      yes: "Yes, turn off",
      doing: "Turning off…",
      cancel: "Cancel",
    },
    signOut: {
      title: "Confirm sign out",
      text: (name: string) =>
        `Are you sure you want to sign out ${name} everywhere? They can sign in again, but may lose changes they haven’t saved.`,
      yes: "Yes, sign out",
      doing: "Signing out…",
      cancel: "Cancel",
    },
    cancel: {
      title: "Confirm cancellation",
      text: (email: string) =>
        `Are you sure you want to cancel the invitation for ${email}? The link in the email stops working.`,
      yes: "Yes, cancel it",
      doing: "Cancelling…",
      cancel: "Keep it",
    },
  } satisfies Record<string, QuestionWords & { text: (who: string) => string }>,
}
