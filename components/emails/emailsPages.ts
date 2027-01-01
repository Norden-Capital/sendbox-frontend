/** Everything under Emails. */
export const emailsPages = {
  saved: "/emails",
  preBuilt: "/emails/pre-built",
  builder: "/emails/builder",
  view: "/emails/view",
}

/** What Pre-built shows, in its address: one kind, or one email in full. */
export const preBuiltQuery = { kind: "kind", show: "show" } as const

/** Every saved email has an address of its own. */
export const savedEmail = (id: string) => `${emailsPages.builder}/${id}`

/** An email alone, for a tab of its own: a ready-made or a saved one, by its id */
export function emailAlone({ module, saved }: { module?: string; saved?: string }) {
  const query = new URLSearchParams()
  if (module) query.set("module", module)
  if (saved) query.set("email", saved)
  return query.size ? `${emailsPages.view}?${query}` : emailsPages.view
}

/** What a new email begins with */
export type Beginning = {
  /** The ready-made email or section by its id. Without one it is empty. */
  module?: string
  /** The folder it will be saved in */
  folder?: string | null
}

/** All of it is in the address, by these names. */
export function newEmail({ module, folder }: Beginning = {}) {
  const query = new URLSearchParams()
  if (module) query.set("module", module)
  if (folder) query.set("folder", folder)
  return query.size ? `${emailsPages.builder}?${query}` : emailsPages.builder
}

/**
 * Read from the address and not from the page: a new email gets its own when it is saved,
 * without loading. On the server there is none.
 */
export function idInAddress() {
  const start = savedEmail("")
  const path = globalThis.location?.pathname
  return path?.startsWith(start) ? path.slice(start.length) : undefined
}
