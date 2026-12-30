"use client"

import { useEffect, useMemo, useRef } from "react"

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
  onHeight,
}: {
  email: Email
  /** Its name */
  title: string
  screen: Screen
  scale: string
  /** In px of the email */
  height: number
  /** For a card */
  small?: boolean
  /** Once everything in it is there. Says how high the email is. */
  onHeight: (height: number) => void
}) {
  const html = useMemo(() => {
    const page = renderPreview(
      email,
      title,
      `html{overflow:hidden}${small ? smallStyles : ""}`
    )
    // Without this, a picture can be white at first, and a small one may stay so.
    return small ? page.replaceAll("<img ", '<img decoding="sync" ') : page
  }, [email, title, small])
  const { window, shown } = screens[screen]

  const frame = useRef<HTMLIFrameElement>(null)
  const measure = () => {
    const table = frame.current?.contentDocument?.body?.firstElementChild
    onHeight(Math.ceil(table?.getBoundingClientRect().height ?? height))
  }
  const measureAgain = useLatest(measure)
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
        findLostPictures()
      }}
      className="pointer-events-none absolute top-0 left-0 max-w-none origin-top-left scheme-light"
      style={{
        width: window,
        height,
        transform: `scale(${scale}) translateX(${(shown - window) / 2}px)`,
      }}
    />
  )
}
