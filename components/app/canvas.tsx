"use client"

import { onlyWhileVisible } from "@/components/entry/darkCanvas"
import type { Theme } from "@/lib/session"

function styles(name: string): Record<Theme, string> {
  const light = `html, body { background: var(--${name}-light); color-scheme: light; }`
  const dark = `html, body { background: var(--${name}-dark); color-scheme: dark; }`
  return {
    LIGHT: light,
    DARK: dark,
    SYSTEM: `${light} @media (prefers-color-scheme: dark) { ${dark} }`,
  }
}

/**
 * Makes the area behind the page follow too, seen before the page is drawn and
 * when scrolling past the end. The page itself: app/workspace.css, and
 * app/playground.css for the new email builder.
 */
export function Canvas({
  theme,
  name = "canvas",
}: {
  theme: Theme
  name?: "canvas" | "playground"
}) {
  return <style ref={onlyWhileVisible}>{styles(name)[theme]}</style>
}
