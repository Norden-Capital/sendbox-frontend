/** Everything under Emails. */
export const emailsPages = {
  saved: "/emails",
  preBuilt: "/emails/pre-built",
  newEmail: "/emails/editor/new",
}

/** What Pre-built shows, in its address: one kind, or one email in full. */
export const preBuiltQuery = { kind: "kind", show: "show" } as const

/** A new email that begins with a ready-made one. Read by openDesign.ts. */
export const newEmailWith = (id: string) =>
  `${emailsPages.newEmail}?module=${encodeURIComponent(id)}`
