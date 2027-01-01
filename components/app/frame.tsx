"use client"

import { useMemo, useState } from "react"

import { TooltipProvider } from "@/components/ui/tooltip"
import type { Me } from "@/lib/session"
import { cn } from "@/lib/utils"

import { appCopy } from "./appCopy"
import { Canvas } from "./canvas"
import { FrameContext } from "./frameContext"
import { Header } from "./header"
import { Messages } from "./messages"
import { SessionEnded } from "./sessionEnded"
import { Sidebar } from "./sidebar"
import { useTheme } from "./theme"

/** Around every signed-in page: the header, the sidebar, and room for popups. */
export function Frame({
  me,
  className,
  children,
}: {
  me: Me
  className?: string
  children: React.ReactNode
}) {
  const [popups, setPopups] = useState<HTMLElement | null>(null)
  const { theme } = useTheme(me.preferences.theme)
  const frame = useMemo(() => ({ me, popups }), [me, popups])

  return (
    <FrameContext value={frame}>
      <div
        data-theme={theme}
        className={cn(
          "workspace h-svh overflow-x-auto overflow-y-hidden font-app text-[13.5px]/4.5 text-foreground",
          className
        )}
      >
        <Canvas theme={theme} />
        <a
          href="#page"
          className="popup absolute -top-30 left-(--edge) z-50 px-3 py-2 outline-ring focus:top-2 focus:outline-2"
        >
          {appCopy.skip}
        </a>
        <TooltipProvider delay={150}>
          {/* Narrower than this, nothing gets smaller any more, and it scrolls. */}
          <div className="flex h-full min-w-180 flex-col">
            <Header />
            <div className="flex min-h-0 flex-1">
              <Sidebar />
              <main
                id="page"
                tabIndex={-1}
                className="mt-2.5 min-w-0 flex-1 overflow-y-auto outline-none [scrollbar-gutter:stable]"
              >
                {children}
              </main>
            </div>
          </div>
        </TooltipProvider>
        <div ref={setPopups} />
        <SessionEnded />
        <Messages />
      </div>
    </FrameContext>
  )
}
