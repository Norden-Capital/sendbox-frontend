/** Every word on the Invitations tab. The dialog to invite someone is in usersCopy. */
export const invitationsCopy = {
  title: "Invitations",
  states: {
    SENT: "Sent",
    FAILED: "Not sent",
    SENDING: "Sending",
    EXPIRED: "Expired",
  },
  columns: {
    email: "Email",
    state: "Status",
    invited: "Invited",
    until: "Link works until",
  },
  noLink: "7 days after sending",
  invitedOn: (time: string) => `Invited ${time}`,
  again: "Send again",
  againTo: (email: string) => `Send again: ${email}`,
  sending: "Sending…",
  cancel: "Cancel invitation",
  empty: {
    title: "No open invitations",
    text: "Invite someone and you can follow their invitation here until they join.",
  },
  failed: "We couldn't load the invitations",
  info: {
    open: "Open invitations",
    notSent: "Not sent yet",
    of: (n: number) => `of ${n}`,
    none: "Nothing chosen",
    noneText:
      "Choose an invitation to see how it's doing. A link works for 7 days. Expired invitations leave this list by themselves after 30 days.",
    details: "Details",
    invited: "Invited",
    lastSent: "Last sent",
    until: "Link works until",
    expired: "Link stopped working",
    states: {
      SENT: "They haven't joined yet. The email can take a few minutes, and sometimes lands in the spam folder.",
      FAILED:
        "The email didn't go out. Check that the address is right, then send it again.",
      SENDING: "The email is on its way out.",
      EXPIRED:
        "They didn't join in time. Send it again and they get a new link for 7 days.",
    },
  },
  sentAgain: (email: string) =>
    `A new invitation is on its way to ${email}. The older link stopped working.`,
  notSentAgain:
    "The email still didn't go out. The invitation is saved, so you can try again.",
  gone: "This invitation is no longer open. They joined, or it was cancelled.",
  cancelled: (email: string) => `The invitation for ${email} is cancelled.`,
  cancelDialog: {
    title: "Cancel this invitation?",
    text: (email: string) =>
      `The link for ${email} stops working right away. You can invite this address again later.`,
    keep: "Keep it",
    button: "Cancel invitation",
    busy: "Cancelling…",
  },
}
