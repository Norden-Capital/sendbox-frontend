const start = "/emails/builder"

/** Every saved email has an address of its own. Without an id: a new one. */
export const builderPage = (id?: string) => (id ? `${start}/${id}` : start)

/**
 * Read from the address: a new email gets its own when it is saved, without loading.
 * On the server there is none.
 */
export function idInAddress() {
  const path = globalThis.location?.pathname
  return path?.startsWith(`${start}/`) ? path.slice(start.length + 1) : undefined
}
