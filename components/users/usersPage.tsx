"use client"

import { useEffect, useRef, useState } from "react"

import { problemText } from "@/components/app/problems"
import { CloudCrossIcon, type Icon, SearchNormalIcon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import { picture, PlainBadge, said, strongButton, WaitingBadges } from "./badge"
import { InvitationBadge } from "./invitationBadge"
import { InviteBadge } from "./inviteBadge"
import { PersonBadge, type Side } from "./personBadge"
import { ShapeLight } from "./shapes"
import { useInvitations } from "./useInvitations"
import { useInvite } from "./useInvite"
import { usersCopy as copy } from "./usersCopy"
import { setSearchable, type Show, useShown } from "./usersShown"
import { useUsers } from "./useUsers"

/** Everybody with an account, everybody who is invited, and the way to invite. */
export function UsersPage() {
  const { search, show, showEverybody } = useShown()
  const users = useUsers(userFilter(show, search))
  const invitations = useInvitations()
  const invite = useInvite(invitations)
  /** The badge that is turned: one at a time. */
  const [turned, setTurned] = useState<{ id: string; side: Side }>()
  const heading = useRef<HTMLHeadingElement>(null)

  const { current: isCurrent } = users
  const everybody = show === "everybody" && !search
  const people = users.users ?? []
  const invited =
    show === "everybody" || show === "invited"
      ? (invitations.data ?? []).filter(({ email }) => fits(email, search))
      : []
  const isLoaded = (show === "invited" || !!users.users) && !!invitations.data
  const onlyOne =
    everybody && isCurrent && !users.hasMore && people.length === 1 && !invited.length

  function turn(id: string, side: Side) {
    const isAnother = turned?.id !== id
    if (isAnother && side === "front") return true
    // What is typed on the other one would be lost, if that one is still here.
    const isEditing =
      turned?.side === "edit" && people.some(({ id }) => id === turned.id)
    if (isAnother && isEditing) return false
    // A click on another one already turned that one.
    setTurned((now) =>
      side !== "front" ? { id, side } : now?.id === id ? undefined : now
    )
    return true
  }

  const error = !users.users && show !== "invited" ? users.error : undefined
  const problem = error ?? invitations.error
  const nobody = isLoaded && !everybody && !people.length && !invited.length

  // The header can't know. It keeps what it has while nothing is known here either.
  const isKnown = !everybody || !!problem || (isLoaded && isCurrent)
  useEffect(() => {
    if (isKnown) setSearchable(!onlyOne)
  }, [isKnown, onlyOne])

  function content() {
    if (problem) {
      return (
        <Notice
          Icon={CloudCrossIcon}
          title={copy.problem}
          text={problemText(problem)}
          button={copy.again}
          onClick={() => {
            users.reload()
            invitations.reload()
          }}
        />
      )
    }
    if (!isLoaded) {
      return (
        <ul className={cn(grid, "badge-late")}>
          <WaitingBadges n={10} />
        </ul>
      )
    }
    if (nobody && (search || show === "off")) {
      return (
        <Notice
          Icon={SearchNormalIcon}
          title={search ? copy.nobody.title : copy.nobody.off}
          text={search ? copy.nobody.text(search) : undefined}
          button={copy.nobody.showAll}
          onClick={showEverybody}
        />
      )
    }
    const canInvite = !search && (show === "everybody" || show === "invited")
    const inviteBadge = canInvite && <InviteBadge key="invite" invite={invite} />
    return (
      <ul className={onlyOne ? alone : grid}>
        {!onlyOne && inviteBadge}
        {people.map((user) => (
          <PersonBadge
            key={user.id}
            user={user}
            side={turned?.id === user.id ? turned.side : "front"}
            onSide={(side) => turn(user.id, side)}
            onChange={(now) => users.change(user.id, now)}
          />
        ))}
        {onlyOne && inviteBadge}
        {users.hasMore ? (
          users.error ? (
            <PlainBadge>
              <Words
                Icon={CloudCrossIcon}
                title={copy.restProblem}
                button={copy.again}
                onClick={users.reload}
              />
            </PlainBadge>
          ) : (
            <MoreBadges key={people.length} onShown={users.more} />
          )
        ) : (
          invited.map((invitation) => (
            <InvitationBadge
              key={invitation.id}
              invitation={invitation}
              invitations={invitations}
              onGone={() => heading.current?.focus({ preventScroll: true })}
            />
          ))
        )}
      </ul>
    )
  }

  return (
    <div className="relative pt-3.5 pr-[calc(var(--edge)-8px)] pb-10 pl-2">
      <h1 ref={heading} tabIndex={-1} className="sr-only">
        {copy.title}
      </h1>
      <ShapeLight />
      {content()}
    </div>
  )
}

const grid = "grid grid-cols-[repeat(auto-fill,minmax(212px,1fr))] gap-x-5.5 gap-y-7"
/** Two larger ones in the middle */
const alone = "mt-14.75 flex justify-center gap-6.5 *:w-59 *:[zoom:1.18]"

/** For the API. Null when nobody with an account is shown. */
function userFilter(show: Show, search: string) {
  if (show === "invited") return null
  const filter = new URLSearchParams()
  if (show !== "everybody") filter.set("status", show === "off" ? "OFF" : "ACTIVE")
  if (search) filter.set("q", search)
  return String(filter)
}

/** The API has no search for invitations: the same as it does for people. */
function fits(email: string, search: string) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  return words.every((word) => email.toLowerCase().includes(word))
}

/** Stand where the next people will be, and ask for them when they are nearly seen. */
function MoreBadges({ onShown }: { onShown: () => void }) {
  const first = useRef<HTMLLIElement>(null)
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (isIntersecting) onShown()
      },
      { root: document.getElementById("page"), rootMargin: "400px" }
    )
    if (first.current) watch.observe(first.current)
    return () => watch.disconnect()
  }, [onShown])
  return <WaitingBadges n={4} ref={first} />
}

type WordsProps = {
  Icon: Icon
  title: string
  text?: string
  button: string
  onClick: () => void
}

function Words({ Icon, title, text, button, onClick }: WordsProps) {
  return (
    <>
      <span className={picture}>
        <Icon className="size-14.5 text-icon" />
      </span>
      <div role="status" className="shrink-0">
        <p className="text-[19px]/6.25 text-ink">{title}</p>
        {text && <p className={cn(said, "wrap-anywhere")}>{text}</p>}
      </div>
      <button type="button" onClick={onClick} className={cn(strongButton, "mt-4")}>
        {button}
      </button>
    </>
  )
}

/** One badge in the middle, instead of all the others */
function Notice(words: WordsProps) {
  return (
    <ul className="mt-24.5 flex justify-center">
      <PlainBadge className="w-69.5 [zoom:1.12]">
        <Words {...words} />
      </PlainBadge>
    </ul>
  )
}
