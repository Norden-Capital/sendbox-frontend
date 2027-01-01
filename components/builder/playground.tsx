"use client"

import { useMemo, useState } from "react"

import { Canvas } from "@/components/app/canvas"
import { FrameContext } from "@/components/app/frameContext"
import { Messages } from "@/components/app/messages"
import { SessionEnded } from "@/components/app/sessionEnded"
import { useTheme } from "@/components/app/theme"
import { TooltipProvider } from "@/components/ui/tooltip"
import type { Me } from "@/lib/session"
import { cn } from "@/lib/utils"

/**
 * The ground of the builder, in the light or dark version its person has chosen, with
 * room for popups.
 */
export function Playground({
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
          "workspace playground isolate h-svh overflow-x-auto overflow-y-hidden font-app text-[13.5px]/4.5 text-foreground",
          className
        )}
      >
        <Canvas theme={theme} name="playground" />
        <TooltipProvider delay={150}>{children}</TooltipProvider>
        <div ref={setPopups} />
        <SessionEnded />
        <Messages />
      </div>
    </FrameContext>
  )
}
