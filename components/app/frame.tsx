"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { type FrameView, saveFrameView } from "@/lib/frameView"
import type { Me } from "@/lib/session"
import { cn } from "@/lib/utils"

import { appCopy } from "./appCopy"
import { FrameContext, type Theme } from "./frameContext"
import { Messages } from "./messages"
import { PageCanvas } from "./pageCanvas"
import { SessionEnded } from "./sessionEnded"
import { PhoneBar, SideMenu } from "./sideMenu"

const PHONE = "(max-width: 720px)"
const NARROW = "(max-width: 1180px)"

/** Around every signed-in page: the menu, the theme, and room for dialogs and messages. */
export function Frame({
  me: signedIn,
  view: savedView,
  className,
  children,
}: {
  me: Me
  view: FrameView
  className?: string
  children: React.ReactNode
}) {
  const [me, setMe] = useState(signedIn)
  const [triedTheme, tryTheme] = useState<Theme>()
  const [view, showView] = useState(savedView)
  const [over, setOver] = useState<false | "panel" | "sheet">(false)
  const [popups, setPopups] = useState<HTMLElement | null>(null)
  const theme = triedTheme ?? me.preferences.theme

  // Always the same one: pages call it when they are left.
  const closeOver = useCallback(() => setOver(false), [])

  // A window made wider has the panel in its own column again.
  useEffect(() => {
    const narrow = matchMedia(NARROW)
    narrow.addEventListener("change", closeOver)
    return () => narrow.removeEventListener("change", closeOver)
  }, [closeOver])

  const frame = useMemo(() => {
    function setView(change: Partial<FrameView>) {
      const next = { ...view, ...change }
      showView(next)
      saveFrameView(next)
    }
    function openOver() {
      if (!matchMedia(NARROW).matches) return false
      setOver(matchMedia(PHONE).matches ? "sheet" : "panel")
      return true
    }
    return {
      me,
      setMe,
      tryTheme,
      view,
      setView,
      over,
      isInfoOpen: () =>
        matchMedia(NARROW).matches ? over !== false : !view.infoClosed,
      openInfo() {
        if (!openOver() && view.infoClosed) setView({ infoClosed: false })
      },
      openOver,
      closeOver,
      popups,
    }
  }, [me, view, over, closeOver, popups])

  return (
    <FrameContext value={frame}>
      <PageCanvas theme={theme} />
      <div
        data-theme={theme}
        className={cn(
          "workspace min-h-svh bg-sidebar font-sans text-[13.5px]/5 tracking-[-0.005em] text-foreground",
          className
        )}
      >
        <a
          href="#page"
          className="absolute -top-15 left-4 z-50 rounded-[9px] bg-ink px-3.5 py-1.5 font-medium text-primary-foreground outline-offset-2 outline-ring focus:top-3 focus:outline-2"
        >
          {appCopy.frame.skip}
        </a>
        <PhoneBar />
        <div
          className={cn(
            "flex h-svh gap-2 py-2 pr-2 phone:block phone:h-auto phone:px-1.5 phone:pt-0 phone:pb-1.5",
            view.menuHidden && "pl-2"
          )}
        >
          <SideMenu />
          <span id="page" tabIndex={-1} className="sr-only" />
          {children}
        </div>
        <div ref={setPopups} />
        <SessionEnded />
        <Messages />
      </div>
    </FrameContext>
  )
}
