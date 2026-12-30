"use client"

import { useSyncExternalStore } from "react"

import { putApi } from "@/lib/callApi"
import type { Preferences, Theme } from "@/lib/session"

import { sayProblem } from "./messages"
import { problemText } from "./problems"

/** Picked since the page was loaded. A full load starts from the saved one again. */
let picked: Theme | undefined
let saving: Promise<void> | undefined

const listeners = new Set<() => void>()

/** What is shown now, and whether that is dark on this computer. */
export function useTheme(saved: Theme) {
  const theme = useSyncExternalStore(
    listen,
    () => picked ?? saved,
    () => saved
  )
  const dark = useSyncExternalStore(
    listen,
    () => isDark(theme),
    () => theme === "DARK"
  )
  return { theme, dark }
}

/** Changes the look at once, and saves it for every device in the background. */
export function switchTheme(preferences: Preferences) {
  picked = isDark(picked ?? preferences.theme) ? "LIGHT" : "DARK"
  listeners.forEach((changed) => changed())
  saving ??= save(preferences).finally(() => (saving = undefined))
}

/** Before leaving: resolves when nothing is on its way anymore. */
export async function themeSaved() {
  await saving
}

/** One at a time, so that the last choice is also the last one to arrive. */
async function save({ dateFormat, timeZone }: Preferences) {
  for (;;) {
    const theme = picked!
    const result = await putApi("/api/me/preferences", {
      theme,
      dateFormat,
      timeZone,
    })
    if (theme !== picked) continue
    if (!result.ok) sayProblem(problemText(result.error))
    return
  }
}

function isDark(theme: Theme) {
  return theme === "SYSTEM" ? computer().matches : theme === "DARK"
}

function computer() {
  return matchMedia("(prefers-color-scheme: dark)")
}

function listen(changed: () => void) {
  const query = computer()
  listeners.add(changed)
  query.addEventListener("change", changed)
  return () => {
    listeners.delete(changed)
    query.removeEventListener("change", changed)
  }
}
