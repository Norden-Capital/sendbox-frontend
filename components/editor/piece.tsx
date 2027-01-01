import { useState } from "react"

import { EmailFrame, screens } from "@/components/emails/emailFrame"
import { useFrameTurn } from "@/components/emails/useFrameTurn"
import type { Email } from "@/lib/email/model"
import { cn } from "@/lib/utils"

/** In the panel, between its edges, in px */
export const panelRoom = 324
/** For each of two beside each other */
export const halfOf = (room: number) => (room - 10) / 2

/**
 * A small picture of a ready-made email or section, as high as it is or up to
 * `most` px. It is only drawn once it is in sight.
 */
export function Piece({
  email,
  name,
  width,
  most = Infinity,
  least = 0,
  className,
}: {
  email: Email
  name: string
  /** In px */
  width: number
  most?: number
  /** Not lower than this. What is lower stands in the middle. */
  least?: number
  className?: string
}) {
  const { ref, stage, arrived } = useFrameTurn<HTMLDivElement>(1)
  const [height, setHeight] = useState<number>()
  const scale = width / screens.computer.shown
  const own = Math.min(height ? height * scale : Math.min(most, width * 0.6), most)
  return (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-xl bg-white shadow-[0_0_0_1px_var(--line)]",
        className
      )}
      style={{ width, height: Math.max(own, least) }}
    >
      {stage !== "waiting" && (
        <div
          className="absolute inset-x-0"
          style={{ top: Math.max(0, least - own) / 2 }}
        >
          <EmailFrame
            small
            email={email}
            title={name}
            screen="computer"
            scale={String(scale)}
            height={Math.ceil(Math.min(height ?? 1200, most / scale))}
            onHeight={(height) => {
              setHeight(height)
              arrived()
            }}
          />
        </div>
      )}
    </div>
  )
}
