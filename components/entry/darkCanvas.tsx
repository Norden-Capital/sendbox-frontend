"use client"

/**
 * Makes the area behind the page dark too, seen when scrolling past the end.
 * Switched off while the router keeps the page hidden, so it never colors
 * another one.
 */
export function DarkCanvas() {
  return (
    <style ref={onlyWhileVisible}>
      {"html, body { background: oklch(0.145 0 0); color-scheme: dark; }"}
    </style>
  )
}

/** For a style element. */
export function onlyWhileVisible(style: HTMLStyleElement | null) {
  if (style) style.media = ""
  return () => {
    if (style) style.media = "not all"
  }
}
