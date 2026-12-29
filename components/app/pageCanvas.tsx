"use client"

import { onlyWhileVisible } from "@/components/entry/darkCanvas"

import type { Theme } from "./frameContext"

const colors: Record<Theme, string> = {
  LIGHT: "background: #e9ebf0; color-scheme: light",
  DARK: "background: #08080a; color-scheme: dark",
  SYSTEM: "background: light-dark(#e9ebf0, #08080a); color-scheme: light dark",
}

/** The desk also fills what is behind the page, seen when scrolling past the end. */
export function PageCanvas({ theme }: { theme: Theme }) {
  return (
    <style ref={onlyWhileVisible}>{`html, body { ${colors[theme]}; }`}</style>
  )
}
