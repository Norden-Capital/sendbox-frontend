"use client"

import { usePathname } from "next/navigation"
import { useMemo, useState } from "react"

import { isEditorPage } from "@/components/editor/editorPages"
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
  // The editor needs all of the window, and has a bar of its own.
  const isEditor = isEditorPage(usePathname())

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
          <div
            className={cn("flex h-full flex-col", isEditor ? "min-w-275" : "min-w-180")}
          >
            {!isEditor && <Header />}
            <div className="flex min-h-0 flex-1">
              {!isEditor && <Sidebar />}
              <main
                id="page"
                tabIndex={-1}
                className={cn(
                  "min-w-0 flex-1 outline-none",
                  isEditor
                    ? "overflow-hidden"
                    : "mt-2.5 overflow-y-auto [scrollbar-gutter:stable]"
                )}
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
