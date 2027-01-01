import type { Unsaved } from "./saving"

/**
 * Work that the server doesn't have yet, kept in this browser: for a lost
 * connection, a closed window or an ended session. Each open editor has a draft of
 * its own, and a lock that says so. A draft without a lock was left behind.
 */

const prefix = "sendbox:unsaved:"

type Kept = Unsaved & { at: number; module?: string; folderId?: string | null }

export type Draft = {
  key: string
  unsaved: Unsaved
  module?: string
  folderId?: string | null
}

/**
 * What this person left behind: of one design, or of new ones without an id. Who
 * chooses a ready-made module gets only what they began with that module.
 */
export async function findDraft(
  person: string,
  id: string | undefined,
  module?: string
): Promise<Draft | undefined> {
  const { held = [] } = (await navigator.locks?.query()) ?? {}
  const open = new Set(held.map(({ name }) => name))
  const [last] = Object.keys(localStorage)
    .filter((key) => key.startsWith(prefix + person) && !open.has(key))
    .flatMap((key) => {
      const kept = read(key)
      const wanted = kept?.saved?.id === id && (!module || kept?.module === module)
      return kept && wanted ? [{ key, ...kept }] : []
    })
    .sort((a, b) => b.at - a.at)
  if (!last) return undefined
  const { key, name, email, saved, sent } = last
  const { module: begun, folderId } = last
  return { key, unsaved: { name, email, saved, sent }, module: begun, folderId }
}

function read(key: string): Kept | undefined {
  try {
    return JSON.parse(localStorage.getItem(key)!) as Kept
  } catch {
    return undefined
  }
}

/** Goes on with a draft, or starts a new one. */
export function keepDraft(
  person: string,
  {
    key = `${prefix}${person}:${crypto.randomUUID()}`,
    module,
    folderId,
  }: { key?: string; module?: string; folderId?: string | null } = {}
) {
  let unsaved: Unsaved | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let free: (() => void) | undefined
  let closed = false
  void navigator.locks?.request(
    key,
    () =>
      new Promise<void>((resolve) => {
        if (closed) resolve()
        free = resolve
      })
  )

  function writeNow() {
    clearTimeout(timer)
    timer = undefined
    if (!unsaved) return localStorage.removeItem(key)
    try {
      const kept: Kept = { ...unsaved, module, folderId, at: Date.now() }
      localStorage.setItem(key, JSON.stringify(kept))
    } catch {
      // No room. The server still gets it, and closing the window asks first.
    }
  }

  return {
    keep(next: Unsaved | undefined) {
      unsaved = next
      if (!next) return writeNow()
      // Not with every letter
      timer ??= setTimeout(writeNow, 300)
    },
    writeNow,
    /** Only the first time: by then, somebody else may go on with it. */
    close() {
      if (closed) return
      writeNow()
      closed = true
      free?.()
    },
  }
}
