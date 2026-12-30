"use client"

import { onlyWhileVisible } from "@/components/entry/darkCanvas"
import type { Theme } from "@/lib/session"

const light = "html, body { background: var(--canvas-light); color-scheme: light; }"
const dark = "html, body { background: var(--canvas-dark); color-scheme: dark; }"

const styles: Record<Theme, string> = {
  LIGHT: light,
  DARK: dark,
  SYSTEM: `${light} @media (prefers-color-scheme: dark) { ${dark} }`,
}

/**
 * Makes the area behind the page follow too, seen before the page is drawn and
 * when scrolling past the end. The page itself: app/workspace.css.
 */
export function Canvas({ theme }: { theme: Theme }) {
  return <style ref={onlyWhileVisible}>{styles[theme]}</style>
}
