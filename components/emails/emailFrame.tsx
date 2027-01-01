"use client"

import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef } from "react"

import { findLostPictures, watchPictures } from "@/lib/email/lostPictures"
import { type Email, emailWidth } from "@/lib/email/model"
import { previewSandbox, renderPreview } from "@/lib/email/preview"
import { useLatest } from "@/lib/useLatest"

/**
 * How wide the window around an email is. On a computer 1px more on each side:
 * up to the width of the email itself, it would already look as on a phone.
 */
export const screens = {
  computer: { window: emailWidth + 2, shown: emailWidth },
  phone: { window: 375, shown: 375 },
}
export type Screen = keyof typeof screens

/**
 * Drawn very small, what lib/email/render.ts does against thin lines between
 * colored rows isn't enough. There a strip in the color of the row lies over the
 * line. It is less than a pixel high.
 */
const smallStyles = `td[style*="box-shadow"]{position:relative}
td[style*="box-shadow"]::after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:6px;background:inherit}`

/**
 * Shows exactly the HTML that would be sent, as a page of its own: our styles
 * don't get in, no scripts run, and links lead nowhere. It never scrolls and takes
 * no clicks: what is around it does. `scale` is a number in CSS.
 */
export function EmailFrame({
  email,
  title,
  screen,
  scale,
  height,
  small = false,
  live = false,
  marks = false,
  ref,
  onHeight,
  onComplete,
}: {
  email: Email
  /** Its name */
  title: string
  /**
   * A number is a window of that many px, all of which is shown. Full is as wide as
   * what is around it.
   */
  screen: Screen | number | "full"
  scale: string
  /** In px of the email */
  height: number
  /** For a card */
  small?: boolean
  /** Says the height at once, and again whenever it changes. */
  live?: boolean
  /** Every part says where it is: see lib/email/checks.ts. */
  marks?: boolean
  ref?: React.Ref<HTMLIFrameElement>
  /** Once everything in it is there. Says how high the email is. */
  onHeight: (height: number) => void
  /** All its pictures are there, or won't come. */
  onComplete?: () => void
}) {
  const html = useMemo(() => {
    const page = renderPreview(
      email,
      title,
      `html{overflow:hidden}${small ? smallStyles : ""}`,
      marks
    )
    // Without this, a picture can be white at first, and a small one may stay so.
    return small ? page.replaceAll("<img ", '<img decoding="sync" ') : page
  }, [email, title, small, marks])
  const { window, shown } =
    screen === "computer" || screen === "phone"
      ? screens[screen]
      : { window: screen, shown: screen }
  const aside = window === "full" || shown === "full" ? 0 : (shown - window) / 2

  const frame = useRef<HTMLIFrameElement>(null)
  useImperativeHandle(ref, () => frame.current!)
  const measure = () => {
    const table = frame.current?.contentDocument?.body?.firstElementChild
    const now = table?.getBoundingClientRect().height
    // Nothing has a height on a page that isn't shown.
    if (live && !now) return
    onHeight(Math.ceil(now ?? height))
  }
  const measureAgain = useLatest(measure)
  const complete = useLatest(() => onComplete?.())
  // In another width it has another height. And an email that came with the page from
  // the server can be there before onLoad is.
  useLayoutEffect(() => {
    const there = isThere(frame.current?.contentDocument)
    if (live || there) measureAgain()
    if (there) complete()
  }, [window, live, measureAgain, complete])
  const observer = useRef<ResizeObserver>(null)
  /** Its height changes with each picture that arrives. False while there is no email. */
  const follow = () => {
    const page = frame.current?.contentDocument
    const table = page?.URL === "about:srcdoc" && page.body?.firstElementChild
    if (!table) return false
    observer.current?.disconnect()
    observer.current?.observe(table)
    return true
  }
  const followAgain = useLatest(follow)
  useEffect(() => {
    if (!live) return
    observer.current = new ResizeObserver(() => measureAgain())
    let next = 0
    const look = () => {
      if (!followAgain()) next = requestAnimationFrame(look)
    }
    look()
    return () => {
      cancelAnimationFrame(next)
      observer.current?.disconnect()
      observer.current = null
    }
  }, [live, followAgain, measureAgain])
  useEffect(
    () =>
      watchPictures({
        getPage: () => frame.current?.contentDocument,
        onBack: measureAgain,
      }),
    [measureAgain]
  )
  return (
    <iframe
      ref={frame}
      title={title}
      aria-hidden
      tabIndex={-1}
      sandbox={previewSandbox}
      srcDoc={html}
      onLoad={() => {
        measure()
        follow()
        findLostPictures()
        complete()
      }}
      className="pointer-events-none absolute top-0 left-0 max-w-none origin-top-left scheme-light"
      style={{
        width: window === "full" ? "100%" : window,
        height,
        transform: `scale(${scale}) translateX(${aside}px)`,
      }}
    />
  )
}

/** Before the email, a frame has an empty page, which is complete too: about:blank. */
function isThere(page: Document | null | undefined) {
  return page?.URL === "about:srcdoc" && page.readyState === "complete"
}
