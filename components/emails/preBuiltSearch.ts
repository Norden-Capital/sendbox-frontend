"use client"

import { useSyncExternalStore } from "react"

import type { ReadyMade } from "@/lib/email/modules/readyMade"

/**
 * The name that somebody looks for among the ready-made emails. The field is in
 * the header and the answer is on the page, so both take it from here.
 */
let search = ""
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function usePreBuiltSearch() {
  return useSyncExternalStore(
    subscribe,
    () => search,
    () => ""
  )
}

export function searchPreBuilt(name: string) {
  search = name
  listeners.forEach((listener) => listener())
}

/** Every word of the search has to be in the name. */
export function fits({ name }: ReadyMade, search: string) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  return words.every((word) => name.toLowerCase().includes(word))
}
