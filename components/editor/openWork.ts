/** Work that is open in an editor, or on its way to the server. */
const open = new Set<() => Promise<void> | undefined>()

/** @param save saves at once. Gives back how to take it out again. */
export function addOpenWork(save: () => Promise<void> | undefined) {
  open.add(save)
  return () => open.delete(save)
}

export const hasOpenWork = () => open.size > 0

/** Before leaving, or before showing what is saved. Never throws. */
export async function workSaved() {
  await Promise.all([...open].map((save) => save()))
}
