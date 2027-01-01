"use client"

import { useState } from "react"

import type { Email } from "@/lib/email/model"
import { cn } from "@/lib/utils"

import { EmailFrame, type Screen, screens } from "./emailFrame"
import { useFrameTurn } from "./useFrameTurn"

/** All sizes on a card are for one of this width. --card is how wide it is. */
export const cardWidth = 306
const px = (size: number) => `calc(var(--card) * ${size / cardWidth} * 1px)`

/** For the link in `title`: a click anywhere on the card is one on it. */
export const cardLink =
  "cardLink outline-none after:absolute after:inset-0 after:cursor-pointer"

/** For what is at the right below the card */
export const cardButton =
  "relative z-1 inline-flex h-8.5 shrink-0 cursor-pointer items-center justify-center rounded-[11px] bg-(--plate) text-sm/5 text-ink outline-offset-2 outline-ring transition-colors duration-150 focus-visible:outline-2 motion-reduce:transition-none"

type Look = {
  email: Email
  name: string
}

/**
 * An email on a color of its own, with its name below. A full email is shown on a
 * computer and on a phone, a section by itself and as high as it is.
 */
export function EmailCard({
  email,
  name,
  color,
  section = false,
  height = 236,
  title,
  action,
  id,
  box,
  note,
  chosen = false,
  held = false,
}: Look & {
  color: string
  section?: boolean
  /** Of the colored part */
  height?: number
  /** The name, as a link with `cardLink` */
  title: React.ReactNode
  action: React.ReactNode
  /** Of one that can be chosen and dragged: see components/folders */
  id?: string
  /** What chooses it, in the corner */
  box?: React.ReactNode
  /** Below the name */
  note?: React.ReactNode
  chosen?: boolean
  /** In the hand now */
  held?: boolean
}) {
  const { ref, stage, arrived } = useFrameTurn<HTMLLIElement>(section ? 1 : 2)
  const look = { email, name, onArrived: arrived }
  return (
    <li
      ref={ref}
      data-item={id}
      className={cn(
        "group/card relative w-[calc(var(--card)*1px)]",
        id && "transition-opacity duration-150 select-none motion-reduce:transition-none",
        held && "opacity-40"
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[18px] after:absolute after:inset-0 after:rounded-[18px] after:border-3 after:border-transparent after:transition-colors after:duration-150 group-hover/card:after:border-aim group-has-[.cardLink:focus-visible]/card:after:border-aim motion-reduce:after:transition-none",
          chosen && "after:border-pick! after:bg-pick/15"
        )}
        style={{ height: px(height), background: color }}
      >
        {/* Not quite 0 while it loads: at 0 the browser would only start to draw
            it afterwards, and the card would first fade in white. */}
        {stage !== "waiting" && (
          <div
            className={cn(
              "transition-opacity duration-300 motion-reduce:transition-none",
              stage === "loading" && "opacity-[0.01]"
            )}
          >
            {section ? (
              <Section {...look} room={height} />
            ) : (
              <BothScreens {...look} />
            )}
          </div>
        )}
      </div>
      {box}
      <div className="mt-2.75 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p
            title={name}
            className="truncate text-[clamp(14.5px,calc(var(--card)*0.064px),15.5px)]/5.25 text-ink"
          >
            {title}
          </p>
          {note}
        </div>
        {action}
      </div>
    </li>
  )
}

function BothScreens({ email, name, onArrived }: Look & { onArrived: () => void }) {
  const view = { email, name, onHeight: onArrived }
  return (
    <>
      <View
        {...view}
        screen="computer"
        width={212}
        height={216}
        className="absolute rounded-t-[9px] shadow-(--mail-shadow)"
        style={{ left: px(24), top: px(24) }}
      />
      <div
        className="absolute bg-[#050506] shadow-[0_0_0_1px_rgb(255_255_255/0.35),0_14px_34px_rgb(0_0_0/0.4)]"
        style={{
          right: px(20),
          top: px(62),
          padding: px(4),
          borderRadius: px(20),
        }}
      >
        <View
          {...view}
          screen="phone"
          width={92}
          height={190}
          className="relative"
          style={{ borderRadius: px(16) }}
        />
      </div>
    </>
  )
}

/** In the middle, or from the top if it is too high. */
function Section({
  email,
  name,
  room,
  onArrived,
}: Look & { room: number; onArrived: () => void }) {
  const width = 270
  const [height, setHeight] = useState<number>()
  const own = height && (height * width) / screens.computer.shown
  return (
    <View
      email={email}
      name={name}
      screen="computer"
      width={width}
      height={own ?? room}
      onHeight={(height) => {
        setHeight(height)
        onArrived()
      }}
      className="absolute rounded-[7px] shadow-(--mail-shadow)"
      style={{
        left: px((cardWidth - width) / 2),
        top: px(own && own <= room - 16 ? (room - own) / 2 : 22),
      }}
    />
  )
}

function View({
  email,
  name,
  screen,
  width,
  height,
  onHeight,
  className,
  style,
}: Look & {
  screen: Screen
  width: number
  height: number
  onHeight: (height: number) => void
  className: string
  style: React.CSSProperties
}) {
  const { shown } = screens[screen]
  return (
    <div
      className={cn("overflow-hidden", className)}
      style={{ ...style, width: px(width), height: px(height) }}
    >
      <EmailFrame
        small
        email={email}
        title={name}
        screen={screen}
        scale={`calc(var(--card) * ${width / cardWidth / shown})`}
        height={Math.ceil((height * shown) / width)}
        onHeight={onHeight}
      />
    </div>
  )
}
