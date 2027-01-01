"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { appCopy } from "@/components/app/appCopy"
import { lowerFirst, useDates } from "@/components/app/dates"
import { useFrame } from "@/components/app/frameContext"
import { CrownIcon, SwapIcon } from "@/components/icons/iconsax"
import { fullName, nameOf, type User } from "@/lib/people"
import { useLatest } from "@/lib/useLatest"

import { hintIfCut, picture, twoLines } from "./badge"
import { EditForm } from "./editForm"
import { lookOf } from "./looks"
import { PersonActions } from "./personActions"
import { Shape } from "./shapes"
import { usersCopy } from "./usersCopy"

const copy = usersCopy.person

/** The back has two sides of its own. */
export type Side = "front" | "actions" | "edit"

/**
 * Somebody with an account: who they are on the front, and what the owner can do for
 * them on the back. Only the side that shows can be reached.
 */
export function PersonBadge({
  user,
  side,
  onSide,
  onChange,
}: {
  user: User
  side: Side
  /** @returns whether it may */
  onSide: (side: Side) => boolean
  /** For what was saved */
  onChange: (now: Partial<User>) => void
}) {
  const { popups } = useFrame()
  const turned = side !== "front"
  /** The side on which it hung still at last. Until it does again, it swings. */
  const [still, setStill] = useState(turned)
  /** How often it was turned: what the back says starts anew each time. */
  const [turns, setTurns] = useState(0)
  const badge = useRef<HTMLLIElement>(null)
  const front = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLDivElement>(null)
  /** Where the keyboard goes once the change is on the page */
  const next = useRef<Side>(undefined)
  const { color, shape } = lookOf(user.id)
  const isOff = user.status === "OFF"

  useLayoutEffect(() => {
    if (!next.current) return
    const target =
      next.current === "front"
        ? front.current
        : back.current?.querySelector<HTMLElement>("input, button")
    next.current = undefined
    target?.focus({ preventScroll: true })
  })

  function show(side: Side) {
    if (!onSide(side)) return
    next.current = side
    if (!turned) setTurns(turns + 1)
  }

  // A click anywhere else turns it back too. Not while something is being typed.
  const turnBack = useLatest(() => onSide("front"))
  const isOpen = side === "actions"
  useEffect(() => {
    if (!isOpen) return
    function onClick({ target }: MouseEvent) {
      if (!(target instanceof Node) || !target.isConnected) return
      if (badge.current?.contains(target) || popups?.contains(target)) return
      turnBack()
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [isOpen, popups, turnBack])

  return (
    <li
      ref={badge}
      data-person
      data-turned={turned || undefined}
      data-off={isOff || undefined}
      data-settling={turned !== still || undefined}
      style={{ "--card": isOff ? undefined : color } as React.CSSProperties}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setStill(turned)
      }}
      onKeyDown={(event) => {
        // A question is drawn elsewhere, and closes by itself.
        const isHere = event.currentTarget.contains(event.target as Node)
        if (event.key !== "Escape" || !turned || !isHere) return
        show(side === "edit" ? "actions" : "front")
      }}
      className="badge"
    >
      <i className="badge-strap" />
      <div className="badge-card">
        <button
          ref={front}
          type="button"
          inert={turned}
          onClick={() => show("actions")}
          className="group badge-side badge-front badge-aim w-full cursor-pointer focus-visible:outline-2! focus-visible:outline-offset-3 focus-visible:outline-ring!"
        >
          <Label user={user} />
          <span className="absolute top-7.75 right-3.5 grid size-7.5 place-items-center rounded-[10px] bg-[rgb(22_18_20/0.88)] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <SwapIcon className="size-4.25" />
          </span>
          <span className={picture}>
            <Shape n={shape} className={`size-35.5 ${isOff ? "opacity-50" : ""}`} />
          </span>
          <Who user={user} />
          <span className="sr-only">{copy.turnOver}</span>
        </button>
        <div
          ref={back}
          inert={!turned}
          // So that Escape still works after a click beside the buttons.
          tabIndex={-1}
          role="group"
          aria-label={nameOf(user)}
          className="badge-side badge-back badge-aim outline-none"
        >
          {side === "edit" ? (
            <EditForm
              user={user}
              onSaved={(saved) => {
                onChange(saved)
                show("front")
              }}
              onStop={() => show("actions")}
            />
          ) : (
            <PersonActions
              key={turns}
              user={user}
              turned={turned}
              onChange={onChange}
              onEdit={() => show("edit")}
              onBack={() => show("front")}
            />
          )}
        </div>
      </div>
    </li>
  )
}

function Label({ user: { role, status } }: { user: User }) {
  if (role !== "OWNER" && status !== "OFF") return null
  return (
    <span className="absolute top-8.5 left-4 flex h-6 items-center gap-1.25 rounded-[9px] bg-[rgb(22_18_20/0.88)] px-2.25 text-xs text-white">
      {role === "OWNER" ? (
        <>
          <CrownIcon className="size-3.5" />
          {appCopy.roles.OWNER}
        </>
      ) : (
        copy.off
      )}
    </span>
  )
}

function Who({ user }: { user: User }) {
  const { username, email, lastSignInAt } = user
  const dates = useDates()
  return (
    <>
      <span
        onPointerEnter={hintIfCut}
        className={`text-[19px]/6.25 text-(--card-ink) ${twoLines}`}
      >
        {nameOf(user)}
      </span>
      {fullName(user) && (
        <span onPointerEnter={hintIfCut} className="shrink-0 truncate text-[13px]/4.5">
          {username}
        </span>
      )}
      <span onPointerEnter={hintIfCut} className={`text-[13px]/4.5 ${twoLines}`}>
        {email}
      </span>
      <span className="mt-2.25 shrink-0 text-[12.5px]/4.25">
        {lastSignInAt
          ? copy.signedIn(lowerFirst(dates.dayAndLateTime(lastSignInAt)))
          : copy.neverSignedIn}
      </span>
    </>
  )
}
