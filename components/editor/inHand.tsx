import { useState } from "react"

import { EmailFrame, screens } from "@/components/emails/emailFrame"
import type { Email } from "@/lib/email/model"

import type { Drag } from "./useDrag"

/** What is being dragged, beside the mouse */
export function InHand({ drag: { at, name, Icon, picture } }: { drag: Drag }) {
  const [left, top] = [at[0] + 10, at[1] + 10]
  const box = "pointer-events-none fixed z-50"
  if (picture) {
    return (
      <div
        className={`${box} w-82.5 -rotate-3 overflow-hidden rounded-xl bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_0_0_2.5px_rgb(255_255_255/0.75),0_26px_50px_-14px_rgb(0_0_0/0.6)]`}
        style={{ left, top }}
      >
        <Carried picture={picture} name={name} />
      </div>
    )
  }
  return (
    <div
      className={`${box} flex h-16.5 min-w-19.5 -rotate-4 flex-col items-center justify-center gap-1 rounded-2xl bg-(--dialog) px-2 text-xs/3.75 text-ink shadow-[0_0_0_1px_rgb(0_0_0/0.4),0_0_0_2.5px_rgb(255_255_255/0.75),0_24px_40px_-12px_rgb(0_0_0/0.55)]`}
      style={{ left, top }}
    >
      {Icon && <Icon className="size-6.25 text-icon" />}
      {name}
    </div>
  )
}

/** In px: how wide a section is in the hand, and how much of it can be seen */
const carried = { width: 330, most: 260 }

function Carried({ picture, name }: { picture: Email; name: string }) {
  const [height, setHeight] = useState(200)
  const scale = carried.width / screens.computer.shown
  return (
    <div
      className="relative"
      style={{ height: Math.min(height * scale, carried.most) }}
    >
      <EmailFrame
        small
        email={picture}
        title={name}
        screen="computer"
        scale={String(scale)}
        height={height}
        onHeight={setHeight}
      />
    </div>
  )
}
