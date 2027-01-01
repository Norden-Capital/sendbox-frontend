"use client"

import { ScrollArea } from "@base-ui/react/scroll-area"
import { useState } from "react"

/**
 * Fills a sheet and scrolls what is in it. Our scrollbar lies over its right edge, and
 * so takes no room from the content: the browser's own would.
 */
export function Scroller({
  ref,
  label,
  still = false,
  children,
}: {
  /** What scrolls */
  ref?: React.Ref<HTMLDivElement>
  label: string
  /** There is nothing to scroll yet. */
  still?: boolean
  children: React.ReactNode
}) {
  // After a click, the next key would bring out the line for the keyboard.
  const [isClicked, setClicked] = useState(false)
  return (
    <ScrollArea.Root data-clicked={isClicked || undefined} className="scroller">
      <ScrollArea.Viewport
        ref={ref}
        role="region"
        aria-label={label}
        onFocus={({ currentTarget, target }) => {
          if (target === currentTarget) {
            setClicked(!currentTarget.matches(":focus-visible"))
          }
        }}
        className="isolate size-full overscroll-contain outline-none [overflow-anchor:none]"
        style={still ? { overflow: "hidden" } : undefined}
      >
        {/* Never wider than the sheet */}
        <ScrollArea.Content style={{ minWidth: 0 }}>{children}</ScrollArea.Content>
      </ScrollArea.Viewport>
      {!still && (
        <ScrollArea.Scrollbar className="scroller-bar">
          <ScrollArea.Thumb className="scroller-thumb" />
        </ScrollArea.Scrollbar>
      )}
    </ScrollArea.Root>
  )
}
