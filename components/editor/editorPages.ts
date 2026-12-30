/** Every saved email has an address of its own. */
const start = "/emails/editor/"

export const isEditorPage = (address: string) => address.startsWith(start)

export const editorPage = (id: string) => start + id

/**
 * Read from the address and not from the page: a new email gets its address when
 * it is saved for the first time, and stays on the page for new ones.
 */
export function idInAddress() {
  const id = isEditorPage(location.pathname) && location.pathname.slice(start.length)
  return id && id !== "new" ? id : undefined
}
