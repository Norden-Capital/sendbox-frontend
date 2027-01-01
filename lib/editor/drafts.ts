import type { Unsaved } from "./saving"

/**
 * Work that the server doesn't have yet, kept in this browser: for a lost connection, a
 * closed window or an ended session. Each open email has a draft of its own, and a lock
 * that says so. A draft without a lock was left behind.
 */

const prefix = "sendbox:unsaved:"

/** The second one is from the time when there were two editors. */
const placesOf = (person: string) => [
  `${prefix}${person}:`,
  `${prefix}builder:${person}:`,
]

type Beginning = {
  /** The ready-made one it began with */
  module?: string
  folderId?: string | null
}

type Kept = Unsaved & Beginning & { at: number }

export type Draft = Beginning & {
  key: string
  /** When it was changed last */
  at: number
  unsaved: Unsaved
}

/** Those that are just being left, each with the id of its email if it has one */
const leaving = new Map<Promise<void>, string | undefined>()
/** A call without an answer can take much longer. In ms. */
const waitsFor = 5_000

function left(id: string | undefined) {
  const own = [...leaving].filter(([, each]) => each === id).map(([done]) => done)
  if (!own.length) return
  return Promise.race([
    Promise.all(own),
    new Promise((resolve) => setTimeout(resolve, waitsFor)),
  ])
}

/**
 * What this person left behind, the newest first: of one email, or of new ones without
 * an id. Who chooses a ready-made one gets only what they began with that.
 */
export async function findDrafts(
  person: string,
  id: string | undefined,
  module?: string
): Promise<Draft[]> {
  await left(id)
  const { held = [] } = (await navigator.locks?.query()) ?? {}
  const open = new Set(held.map(({ name }) => name))
  const places = placesOf(person)
  return Object.keys(localStorage)
    .filter((key) => places.some((place) => key.startsWith(place)) && !open.has(key))
    .flatMap((key) => {
      const kept = read(key)
      if (!kept || kept.saved?.id !== id) return []
      if (module && kept.module !== module) return []
      const { at, module: begun, folderId, name, email, saved, sent } = kept
      const unsaved = { name, email, saved, sent }
      return [{ key, at, module: begun, folderId, unsaved }]
    })
    .sort((a, b) => b.at - a.at)
}

const isSame = (one: Unsaved | undefined, other: Unsaved) =>
  one?.name === other.name && one.email === other.email

function read(key: string): Kept | undefined {
  try {
    return JSON.parse(localStorage.getItem(key)!) as Kept
  } catch {
    return undefined
  }
}

/** Gives back how to have it again. */
export function throwAway(key: string) {
  const kept = localStorage.getItem(key)
  localStorage.removeItem(key)
  return () => {
    if (kept) localStorage.setItem(key, kept)
  }
}

/** Goes on with a draft, or starts a new one. */
export function keepDraft(
  person: string,
  {
    key = placesOf(person)[0] + crypto.randomUUID(),
    at,
    ...beginning
  }: Beginning & { key?: string; at?: number } = {}
) {
  let unsaved: Unsaved | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let free: (() => void) | undefined
  let closed = false
  const lock = navigator.locks?.request(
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
      const kept: Kept = { ...unsaved, ...beginning, at: at ?? Date.now() }
      localStorage.setItem(key, JSON.stringify(kept))
    } catch {
      // No room. Closing the window asks first.
    }
  }

  function keep(next: Unsaved | undefined) {
    // Only looking at it doesn't make it newer.
    if (!at || (unsaved && !isSame(next, unsaved))) at = Date.now()
    unsaved = next
    if (!next) return writeNow()
    // Not with every letter
    timer ??= setTimeout(writeNow, 300)
  }

  return {
    keep,
    writeNow,
    /** Gives back how to have it again, once this is closed. */
    throwAway() {
      if (timer) writeNow()
      const putBack = throwAway(key)
      keep(undefined)
      return putBack
    },
    /**
     * Only the first time: by then, somebody else may go on with it.
     * @param after what it still waits for
     */
    close(after?: Promise<void>) {
      if (closed) return
      closed = true
      // The page may be gone in a moment.
      writeNow()
      const id = unsaved?.saved?.id
      const done = Promise.resolve(after).then(async () => {
        if (after) writeNow()
        free?.()
        await lock
        leaving.delete(done)
      })
      leaving.set(done, id)
    },
  }
}
