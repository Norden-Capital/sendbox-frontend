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

/** In the address of a new email: the folder it will be saved in */
export const newEmailFolder = "folder"

export const newEmailIn = (folder: string | null) =>
  folder
    ? `${emailsPages.newEmail}?${newEmailFolder}=${encodeURIComponent(folder)}`
    : emailsPages.newEmail

export const folderInAddress = () =>
  new URLSearchParams(location.search).get(newEmailFolder)
