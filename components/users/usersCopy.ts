import { count } from "@/lib/words"

/** Every word on the Users page, its two tabs and its dialogs. */
export const usersCopy = {
  title: "Users",
  lead: "Everyone who can sign in to SENDBOX. Invite people, help them back in, or turn their access off.",
  tabs: "Users and invitations",
  invitations: "Invitations",
  notSent: (n: number) => `${n} not sent`,
  invite: "Invite someone",
  export: "Export",
  exporting: "Exporting…",
  exported: (n: number) =>
    `The list with ${count(n, "user")} is in your downloads.`,
  search: "Search username, name or email",
  statusFilter: "Status",
  all: "All",
  status: { ACTIVE: "Active", OFF: "Turned off" },
  role: { OWNER: "Owner", MEMBER: "Member" },
  columns: {
    username: "Username",
    email: "Email",
    role: "Role",
    status: "Status",
    lastSignInAt: "Last sign-in",
    createdAt: "Joined",
  },
  you: "You",
  never: "Not yet",
  noName: "Not added",
  lastSignIn: (time: string) => `Last sign-in ${time}`,
  neverSignedIn: "Not signed in yet",

  onlyYou: {
    title: "It's only you here so far",
    text: "Invite the people you work with. They choose their own username and password.",
  },
  nobodyFound: {
    title: (text: string) => `No one matches “${text}”`,
    text: "Check the spelling, or search for a part of the name.",
    button: "Clear search",
  },
  nobodyOff: {
    title: "Nobody is turned off",
    text: "People you turn off can't sign in. You find them here.",
  },
  failed: "We couldn't load the users",
  failedOne: "We couldn't load this person",

  info: {
    active: "Active users",
    notSent: "Invitations not sent",
    of: (n: number) => `of ${n}`,
    none: "Nobody chosen",
    noneText:
      "Choose someone in the list to see when they last signed in, their details and what you can do for them.",
    lastSignIn: "Last sign-in",
    details: "Details",
    name: "Name",
    joined: "Joined",
    roleAndStatus: "Role and status",
    owner: "The owner can't be turned off.",
    reset: (time: string) => `Password reset, sent ${time}`,
    resetLeft: "min left",
    resetSending: "Sending…",
    resetFailed: "Password reset",
    resetFailedValue: "Not sent",
    resetFailedText:
      "The email with the link didn't go out. You can send it again right away.",
  },
  actions: {
    own: "Open My account",
    edit: "Edit details",
    reset: "Send password reset",
    signOut: "Sign out everywhere",
    activity: "See activity",
    turnOn: "Turn on",
    turnOff: "Turn off",
  },
  turnedOn: (name: string) => `${name} can sign in again.`,

  inviteDialog: {
    title: "Invite someone",
    text: "They get an email with a link to choose their own username and password. It works for 7 days.",
    email: "Email",
    placeholder: "name@example.com",
    button: "Send invitation",
    busy: "Sending…",
    done: (email: string) => `The invitation is on its way to ${email}.`,
    notSent: (email: string) =>
      `The invitation for ${email} is saved, but the email didn't go out. You can send it again from the list.`,
  },
  editDialog: {
    title: "Edit details",
    text: (name: string) => `You're changing the account of ${name}.`,
    username: "Username",
    firstName: "First name",
    lastName: "Last name",
    note: "Tell them about a new username: the old one stops working for signing in.",
    button: "Save details",
    busy: "Saving…",
    done: (name: string) => `The details of ${name} are saved.`,
  },
  turnOffDialog: {
    title: (name: string) => `Turn off ${name}?`,
    text: "They're signed out everywhere and can't sign in until you turn them on again. Nothing is deleted.",
    button: "Turn off",
    busy: "Turning off…",
    done: (name: string) => `${name} is turned off and signed out everywhere.`,
  },
  resetDialog: {
    title: (name: string) => `Send ${name} a password reset?`,
    text: (email: string) =>
      `We email a link to ${email}. It works once, for one hour. Until they use it, their password stays the same.`,
    replaces: "The link you sent before stops working.",
    button: "Send link",
    busy: "Sending…",
    done: (email: string) => `The reset link is on its way to ${email}.`,
    notSent:
      "The email didn't go out, so there's no working link yet. You can try again right away.",
  },
  signOutDialog: {
    title: (name: string) => `Sign out ${name} everywhere?`,
    text: "They're signed out on every device and have to sign in again. Their password stays the same.",
    button: "Sign out",
    busy: "Signing out…",
    done: (name: string) => `${name} is signed out everywhere.`,
  },
}
