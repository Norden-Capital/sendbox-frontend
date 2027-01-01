"use client"

import { useId } from "react"

import { AddIcon, DangerIcon, TickCircleIcon } from "@/components/icons/iconsax"

import { picture, PlainBadge, said, strongButton, twoLines } from "./badge"
import type { Invite } from "./useInvite"
import { usersCopy } from "./usersCopy"

const copy = usersCopy.invite

/** The first badge. Its words and its icon say how the last invitation went. */
export function InviteBadge({
  invite: { email, type, send, sending, sentTo, failed, problem },
}: {
  invite: Invite
}) {
  const id = useId()
  const Icon = sentTo ? TickCircleIcon : failed ? DangerIcon : AddIcon
  return (
    <PlainBadge>
      <form
        noValidate
        className="flex flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault()
          void send()
        }}
      >
        <span className={picture}>
          <Icon className="size-16 text-icon" />
        </span>
        <div role="status" className="shrink-0">
          <h2 className="text-[19px]/6.25 text-ink">
            {sentTo ? copy.sent : copy.title}
          </h2>
          {sentTo && (
            <p className={said}>
              <span className={twoLines}>{sentTo}</span>
              {copy.works}
            </p>
          )}
        </div>
        <input
          type="email"
          inputMode="email"
          name="email"
          aria-label={copy.email}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem && `${id}-wrong`}
          placeholder={copy.placeholder}
          value={email}
          readOnly={sending}
          maxLength={254}
          onChange={(event) => type(event.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="mt-3 h-10 w-full shrink-0 rounded-xl bg-well px-3 text-[13.5px]/4.5 text-ink inset-ring inset-ring-(--well-line) outline-ring placeholder:text-muted-foreground focus:outline-2 aria-invalid:inset-ring-2 aria-invalid:inset-ring-(--wrong)"
        />
        {problem && (
          <p
            id={`${id}-wrong`}
            role="alert"
            className="mt-1.5 shrink-0 text-[12.5px]/4 text-(--wrong)"
          >
            {problem}
          </p>
        )}
        <button
          type="submit"
          aria-disabled={sending || undefined}
          className={`mt-2 ${strongButton}`}
        >
          {sending ? usersCopy.sending : failed ? copy.again : copy.send}
        </button>
      </form>
    </PlainBadge>
  )
}
