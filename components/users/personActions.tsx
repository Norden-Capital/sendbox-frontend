"use client"

import { useState } from "react"

import { api } from "@/components/app/api"
import { sayProblem } from "@/components/app/messages"
import { problemText } from "@/components/app/problems"
import { Question } from "@/components/app/question"
import { useApi } from "@/components/app/useApi"
import {
  ClockIcon,
  DangerIcon,
  type Icon,
  KeyIcon,
  LogoutIcon,
  TickCircleIcon,
  UndoArrowIcon,
  UserEditIcon,
  UserMinusIcon,
  UserTickIcon,
} from "@/components/icons/iconsax"
import { nameOf, type ResetLink, type User, type UserDetails } from "@/lib/people"

import { hintIfCut } from "./badge"
import { backStrong } from "./editForm"
import { usersCopy } from "./usersCopy"
import { useSecondsLeft } from "./useSecondsLeft"

const copy = usersCopy.person
const { questions } = usersCopy
const MINUTE_MS = 60_000

const linkIsSending = (user: UserDetails) =>
  user.passwordReset?.emailStatus === "SENDING"

type Doing = "signOut" | "reset" | "turnOff" | "turnOn"

/**
 * What the owner can do for somebody. For themself, less: the API doesn't turn off the
 * owner, and signing out everywhere would end this session too.
 */
export function PersonActions({
  user,
  turned,
  onChange,
  onEdit,
  onBack,
}: {
  user: User
  /** Only then it looks for the reset link that is still open. */
  turned: boolean
  onChange: (now: Partial<User>) => void
  onEdit: () => void
  onBack: () => void
}) {
  const isOwner = user.role === "OWNER"
  const isOff = user.status === "OFF"
  const path = `/api/users/${user.id}` as const
  const details = useApi<UserDetails>(turned && !isOff ? path : null, {
    unfinished: linkIsSending,
  })
  const [doing, setDoing] = useState<Doing>()
  const [asking, setAsking] = useState<"signOut" | "turnOff">()
  const [signedOut, setSignedOut] = useState(false)
  /** Until this moment it says that it was done. */
  const [resetSentUntil, setResetSentUntil] = useState<number>()
  /** The API sends no second email before this one. */
  const [waitUntil, setWaitUntil] = useState<number>()
  const resetSent = useSecondsLeft(resetSentUntil) > 0
  const wait = useSecondsLeft(waitUntil)

  /** @returns the answer, or nothing when it didn't work. Then it has said why. */
  async function run<T = null>(what: Doing, body?: object) {
    if (doing) return
    setDoing(what)
    const answer = await api.post<T>(`${path}/${paths[what]}`, body)
    setDoing(undefined)
    setAsking(undefined)
    if (answer.ok) return answer
    const { error } = answer
    if (error.code === "TOO_SOON") {
      setWaitUntil(Date.now() + (error.retryAfter ?? 60) * 1_000)
      return
    }
    // Turned off somewhere else meanwhile.
    if (error.code === "USER_OFF") onChange({ status: "OFF" })
    sayProblem(problemText(error))
  }

  async function sendReset() {
    const sent = await run<ResetLink>("reset")
    if (!sent) return
    if (sent.data.emailStatus !== "FAILED") setResetSentUntil(Date.now() + MINUTE_MS)
    details.change((old) => ({ ...old, passwordReset: sent.data }))
    details.reload()
  }

  async function signOut() {
    if (await run("signOut")) setSignedOut(true)
  }

  async function turnOff() {
    if (!(await run("turnOff"))) return
    onChange({ status: "OFF" })
    onBack()
  }

  async function turnOn() {
    if (await run("turnOn")) onChange({ status: "ACTIVE" })
  }

  const link = details.data?.passwordReset?.emailStatus
  const reset: Pick<ActionProps, "Icon" | "children" | "off"> =
    doing === "reset" || link === "SENDING"
      ? { Icon: KeyIcon, children: usersCopy.sending, off: true }
      : wait
        ? { Icon: ClockIcon, children: copy.wait(wait), off: true }
        : link === "FAILED"
          ? { Icon: DangerIcon, children: copy.resetFailed }
          : resetSent
            ? { Icon: TickCircleIcon, children: copy.resetSent, off: true }
            : { Icon: KeyIcon, children: copy.reset }

  return (
    <>
      <h2
        onPointerEnter={hintIfCut}
        className="mt-1 mb-2.5 shrink-0 truncate text-[19px]/6.25 text-(--card-ink)"
      >
        {nameOf(user)}
      </h2>
      <Action Icon={UserEditIcon} onClick={onEdit}>
        {copy.edit}
      </Action>
      {!isOwner &&
        !isOff &&
        (signedOut ? (
          <Action key="signOut" Icon={TickCircleIcon} off>
            {copy.signedOut}
          </Action>
        ) : (
          <Action key="signOut" Icon={LogoutIcon} onClick={() => setAsking("signOut")}>
            {copy.signOut}
          </Action>
        ))}
      {!isOff && <Action onClick={sendReset} {...reset} />}
      {!isOwner &&
        (isOff ? (
          <Action
            key="turn"
            Icon={UserTickIcon}
            onClick={turnOn}
            off={doing === "turnOn"}
          >
            {doing === "turnOn" ? copy.turningOn : copy.turnOn}
          </Action>
        ) : (
          <Action key="turn" Icon={UserMinusIcon} onClick={() => setAsking("turnOff")}>
            {copy.turnOff}
          </Action>
        ))}
      <button
        type="button"
        onClick={onBack}
        className={`mt-auto gap-2 [&_svg]:size-4.25 ${backStrong}`}
      >
        <UndoArrowIcon />
        {copy.turnBack}
      </button>
      <Question
        words={questions.signOut}
        text={questions.signOut.text(nameOf(user))}
        Icon={LogoutIcon}
        open={asking === "signOut"}
        busy={doing === "signOut"}
        onYes={signOut}
        onCancel={() => setAsking(undefined)}
      />
      <Question
        words={questions.turnOff}
        text={questions.turnOff.text(nameOf(user))}
        Icon={UserMinusIcon}
        open={asking === "turnOff"}
        busy={doing === "turnOff"}
        onYes={turnOff}
        onCancel={() => setAsking(undefined)}
      />
    </>
  )
}

const paths: Record<Doing, string> = {
  signOut: "sign-out",
  reset: "password-reset",
  turnOff: "turn-off",
  turnOn: "turn-on",
}

type ActionProps = {
  Icon: Icon
  children: string
  /** It only says how it went, and does nothing. */
  off?: boolean
  onClick?: () => void
}

function Action({ Icon, children, off, onClick }: ActionProps) {
  return (
    <button
      type="button"
      aria-disabled={off || undefined}
      onClick={off ? undefined : onClick}
      className="mt-1.75 flex h-10 shrink-0 cursor-pointer items-center gap-2.25 rounded-xl bg-(--card-button) px-2.75 text-[13.5px]/4.5 text-(--card-ink) outline-offset-2 outline-(--card-ink) not-aria-disabled:hover:bg-(--card-button-hover) focus-visible:outline-2 aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:inset-ring-[1.5px] aria-disabled:inset-ring-(--card-button-line)"
    >
      <Icon className="size-4.5 shrink-0" />
      {children}
    </button>
  )
}
