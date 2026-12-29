"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

/**
 * The moving wall of emails. Its code and picture are fetched only on wide
 * screens, and only once the form has been painted.
 */
export function EmailWall() {
  const host = useRef<HTMLDivElement>(null)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const wide = matchMedia("(min-width: 1024px)")
    let left = false
    let started = false
    let removeWall = () => {}

    async function start() {
      if (left || started || !wide.matches) return
      started = true
      try {
        const { createWall } = await import("./createWall")
        if (left || !host.current) return
        removeWall = createWall(host.current, () => setUnavailable(true))
      } catch {
        // The code could not be loaded: show the picture instead.
        if (!left) setUnavailable(true)
      }
    }

    const cancelWait = afterFirstPaint(start)
    wide.addEventListener("change", start)
    return () => {
      left = true
      cancelWait()
      wide.removeEventListener("change", start)
      removeWall()
    }
  }, [])

  return (
    <div
      ref={host}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0",
        unavailable &&
          "bg-[url(/login/wall-fallback.webp)] bg-cover bg-position-[50%_42%]"
      )}
    />
  )
}

/** Runs `then` in an idle moment after the first paint. Returns the cancel. */
function afterFirstPaint(then: () => void) {
  let cancel = () => {}
  function whenIdle() {
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(then)
      cancel = () => cancelIdleCallback(id)
    } else {
      const id = setTimeout(then)
      cancel = () => clearTimeout(id)
    }
  }
  if (PerformanceObserver.supportedEntryTypes?.includes("paint")) {
    const observer = new PerformanceObserver(() => {
      observer.disconnect()
      whenIdle()
    })
    observer.observe({ type: "paint", buffered: true })
    cancel = () => observer.disconnect()
  } else {
    whenIdle()
  }
  return () => cancel()
}
