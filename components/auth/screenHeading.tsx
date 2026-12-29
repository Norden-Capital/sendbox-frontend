"use client"

import { createContext, useContext, useEffect, useRef } from "react"

const LastHeading = createContext<React.RefObject<HTMLElement | null>>({
  current: null,
})

/** Lets each heading know whether another screen was shown before it. */
export function ScreenHeadingProvider({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <LastHeading value={useRef<HTMLElement>(null)}>{children}</LastHeading>
  )
}

/**
 * Takes the focus when the visitor comes from another screen, so that screen
 * readers announce the new one. Not on the first page they open.
 */
export function ScreenHeading({ children }: { children: string }) {
  const lastRef = useContext(LastHeading)
  const heading = useRef<HTMLHeadingElement>(null)

  // Also runs when the router shows a screen again that it had kept hidden.
  useEffect(() => {
    if (lastRef.current && lastRef.current !== heading.current) {
      heading.current?.focus()
    }
    lastRef.current = heading.current
  }, [lastRef])

  return (
    <h1
      ref={heading}
      tabIndex={-1}
      className="text-(length:--form-heading-size) leading-(--form-heading-line) font-semibold tracking-(--heading-tracking) text-balance outline-none"
    >
      {children}
    </h1>
  )
}
