"use client"

import { useDates } from "@/components/app/dates"
import {
  InfoAction,
  InfoActions,
  InfoBody,
  InfoHeading,
  InfoList,
  InfoText,
  InfoWaiting,
  Stat,
} from "@/components/app/infoPanel"
import { Initial, Tag } from "@/components/app/marks"
import type { RowAction } from "@/components/app/rowMenu"
import { fullName, type ResetLink, type User } from "@/lib/people"

import { usePeople } from "./peopleContext"
import { usersCopy } from "./usersCopy"

const copy = usersCopy.info
/** How long a reset link works. */
const LINK_MINUTES = 60

/** The info panel while nobody is chosen. */
export function EverybodyInfo() {
  const { everyone, active, invitations, notSent } = usePeople()
  if (everyone === undefined || active === undefined) return <InfoWaiting />
  const open = invitations.data?.length
  return (
    <InfoBody>
      <Stat
        label={copy.active}
        value={active}
        after={copy.of(everyone)}
        part={(active / everyone) * 100}
      />
      {open && notSent ? (
        <Stat
          label={copy.notSent}
          value={notSent}
          after={copy.of(open)}
          part={(notSent / open) * 100}
          amber
        />
      ) : null}
      <InfoHeading>{copy.none}</InfoHeading>
      <InfoText>{copy.noneText}</InfoText>
    </InfoBody>
  )
}

export function UserInfo({
  user,
  resetLink,
  actions,
}: {
  user: User
  resetLink?: ResetLink | null
  actions: RowAction[]
}) {
  const dates = useDates()
  return (
    <>
      <InfoBody>
        <div className="mb-1 flex min-w-0 items-center gap-3">
          <Initial name={user.username} size="big" off={user.status === "OFF"} />
          <div className="min-w-0 flex-1">
            <b className="block truncate text-base/5.25 font-semibold tracking-[-0.02em] text-ink">
              {user.username}
            </b>
            <small className="block truncate text-[12.5px]/4.25 text-muted-foreground">
              {user.email}
            </small>
          </div>
        </div>
        <Stat
          label={copy.lastSignIn}
          value={
            user.lastSignInAt
              ? dates.dayAndTime(user.lastSignInAt)
              : usersCopy.never
          }
        />
        {resetLink && <ResetLinkStat link={resetLink} />}
        <InfoHeading>{copy.details}</InfoHeading>
        <InfoList
          rows={[
            [copy.name, fullName(user) || usersCopy.noName],
            [copy.joined, dates.day(user.createdAt)],
          ]}
        />
        <InfoHeading>{copy.roleAndStatus}</InfoHeading>
        <div className="flex flex-wrap gap-1.75">
          <Tag>{usersCopy.role[user.role]}</Tag>
          <Tag tone={user.status === "ACTIVE" ? "green" : undefined}>
            {usersCopy.status[user.status]}
          </Tag>
        </div>
        {user.role === "OWNER" && <InfoText>{copy.owner}</InfoText>}
      </InfoBody>
      <InfoActions>
        {actions.map(({ key, text, onPick, ...action }) => (
          <InfoAction key={key} onClick={onPick} {...action}>
            {text}
          </InfoAction>
        ))}
      </InfoActions>
    </>
  )
}

function ResetLinkStat({ link }: { link: ResetLink }) {
  const dates = useDates()
  if (link.emailStatus === "FAILED") {
    return (
      <>
        <Stat label={copy.resetFailed} value={copy.resetFailedValue} />
        <InfoText>{copy.resetFailedText}</InfoText>
      </>
    )
  }
  if (link.emailStatus === "SENDING") {
    return <Stat label={copy.resetFailed} value={copy.resetSending} />
  }
  const left = dates.minutesUntil(link.expiresAt)
  if (left <= 0) return null
  return (
    <Stat
      label={copy.reset(dates.time(link.sentAt))}
      value={left}
      after={copy.resetLeft}
      part={(left / LINK_MINUTES) * 100}
    />
  )
}
