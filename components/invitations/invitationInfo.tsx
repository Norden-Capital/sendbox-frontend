"use client"

import { useDates } from "@/components/app/dates"
import {
  InfoAction,
  InfoActions,
  InfoBody,
  InfoHeading,
  InfoList,
  InfoText,
  Stat,
} from "@/components/app/infoPanel"
import { Mark, Tag, type Tone } from "@/components/app/marks"
import type { RowAction } from "@/components/app/rowMenu"
import {
  SmsIcon,
  SmsNotificationIcon,
  TimerIcon,
} from "@/components/icons/iconsax"
import type { Invitation } from "@/lib/people"

import { invitationsCopy } from "./invitationsCopy"

const copy = invitationsCopy.info

type InvitationState = keyof typeof invitationsCopy.states

/** An email that never went out counts first: nobody had a link to miss. */
export const stateOf = ({
  expired,
  emailStatus,
}: Invitation): InvitationState =>
  expired && emailStatus !== "FAILED" ? "EXPIRED" : emailStatus

export const tones: Record<InvitationState, Tone> = {
  SENT: "green",
  FAILED: "amber",
  SENDING: "blue",
  EXPIRED: "off",
}

const icons = {
  SENT: SmsIcon,
  SENDING: SmsIcon,
  FAILED: SmsNotificationIcon,
  EXPIRED: TimerIcon,
}

export function InvitationMark({
  invitation,
  size,
}: {
  invitation: Invitation
  size?: "card" | "big"
}) {
  const state = stateOf(invitation)
  return <Mark icon={icons[state]} size={size} amber={state === "FAILED"} />
}

/** The info panel while no invitation is chosen. */
export function OpenInvitationsInfo({
  open,
  notSent,
}: {
  open: number
  notSent: number
}) {
  return (
    <InfoBody>
      <Stat label={copy.open} value={open} />
      {notSent > 0 && (
        <Stat
          label={copy.notSent}
          value={notSent}
          after={copy.of(open)}
          part={(notSent / open) * 100}
          amber
        />
      )}
      {open > 0 && (
        <>
          <InfoHeading>{copy.none}</InfoHeading>
          <InfoText>{copy.noneText}</InfoText>
        </>
      )}
    </InfoBody>
  )
}

export function InvitationInfo({
  invitation,
  actions,
}: {
  invitation: Invitation
  actions: RowAction[]
}) {
  const dates = useDates()
  const { email, createdAt, sentAt, expiresAt } = invitation
  const state = stateOf(invitation)
  const wasSent = state !== "FAILED"
  return (
    <>
      <InfoBody>
        <div className="mb-1 flex min-w-0 items-center gap-3">
          <InvitationMark invitation={invitation} size="big" />
          <b className="min-w-0 flex-1 text-[14.5px]/4.75 font-semibold tracking-[-0.02em] wrap-anywhere text-ink">
            {email}
          </b>
        </div>
        <div className="flex">
          <Tag tone={tones[state]}>{invitationsCopy.states[state]}</Tag>
        </div>
        <InfoText>{copy.states[state]}</InfoText>
        <InfoHeading>{copy.details}</InfoHeading>
        <InfoList
          rows={[
            [copy.invited, dates.dayAndTime(createdAt)],
            [copy.lastSent, wasSent && dates.dayAndTime(sentAt)],
            [
              state === "EXPIRED" ? copy.expired : copy.until,
              wasSent && dates.dayAndTime(expiresAt),
            ],
          ]}
        />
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
