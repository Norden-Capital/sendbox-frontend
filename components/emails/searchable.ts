"use client"

import { useSyncExternalStore } from "react"

/** Whether there are saved emails to look through. The search for them is in the header. */
let searchable = false
const listeners = new Set<() => void>()

export function setSearchable(now: boolean) {
  searchable = now
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useSearchable = () =>
  useSyncExternalStore(
    subscribe,
    () => searchable,
    () => false
  )
