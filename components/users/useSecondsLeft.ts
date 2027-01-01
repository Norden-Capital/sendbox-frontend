"use client"

import { useSyncExternalStore } from "react"

function everySecond(update: () => void) {
  const timer = setInterval(update, 1_000)
  return () => clearInterval(timer)
}
const never = () => () => {}

/** Counts down to a moment in ms since 1970, then stays 0. */
export function useSecondsLeft(until: number | undefined) {
  return useSyncExternalStore(
    until ? everySecond : never,
    () => (until ? Math.max(0, Math.ceil((until - Date.now()) / 1_000)) : 0),
    () => 0
  )
}
