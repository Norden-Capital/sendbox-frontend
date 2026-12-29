"use client"

import { useState } from "react"

import { ActionDialog } from "@/components/app/actionDialog"
import { api } from "@/components/app/api"
import { Blank, Failed } from "@/components/app/blank"
import { type Dates, lowerFirst, useDates } from "@/components/app/dates"
import { keepFocus } from "@/components/app/focus"
import { useFrame } from "@/components/app/frameContext"
import { InfoWaiting } from "@/components/app/infoPanel"
import { type Column, List, RowName } from "@/components/app/list"
import { Status } from "@/components/app/marks"
import { say, sayProblem } from "@/components/app/messages"
import { OwnerOnly } from "@/components/app/ownerOnly"
import { formProblem, problemText } from "@/components/app/problems"
import { type RowAction, RowMenu } from "@/components/app/rowMenu"
import { Screen } from "@/components/app/screen"
import {
  Send2Icon,
  SmsIcon,
  TrashIcon,
  UserAddIcon,
} from "@/components/icons/iconsax"
import { Button } from "@/components/ui/button"
import { InviteDialog } from "@/components/users/inviteDialog"
import { usePeople } from "@/components/users/peopleContext"
import { usersCopy } from "@/components/users/usersCopy"
import { UsersHeader } from "@/components/users/usersHeader"
import { usersPath } from "@/components/users/usersPath"
import type { Invitation } from "@/lib/people"

import {
  InvitationInfo,
  InvitationMark,
  OpenInvitationsInfo,
  stateOf,
  tones,
} from "./invitationInfo"
import { invitationsCopy as copy } from "./invitationsCopy"

const path = [...usersPath, { icon: SmsIcon, text: copy.title }]

export function InvitationsPage() {
  return (
    <OwnerOnly path={path}>
      <Invitations />
    </OwnerOnly>
  )
}

function Invitations() {
  const { isInfoOpen, openInfo, closeOver } = useFrame()
  const { invitations: list, notSent = 0 } = usePeople()
  const dates = useDates()
  const [chosen, setChosen] = useState<string>()
  const [sending, setSending] = useState<string>()
  const [inviting, setInviting] = useState(false)
  const [cancelling, setCancelling] = useState<Invitation>()

  const rows = list.data
  const invitation = rows?.find(({ id }) => id === chosen)

  function choose({ id }: Invitation) {
    if (id === chosen && isInfoOpen()) {
      closeOver()
      return setChosen(undefined)
    }
    setChosen(id)
    openInfo()
  }

  async function sendAgain(invitation: Invitation) {
    const { id, email } = invitation
    setSending(id)
    const result = await api.post<Invitation>(`/api/invitations/${id}/resend`)
    setSending(undefined)
    // "Send again" is no longer in the row once it worked.
    keepFocus(id)
    if (!result.ok) {
      if (result.error.code !== "NOT_FOUND") {
        return sayProblem(problemText(result.error))
      }
      list.reload()
      return sayProblem(copy.gone)
    }
    list.change((all) =>
      all.map((other) => (other.id === id ? result.data : other))
    )
    if (result.data.emailStatus === "FAILED") sayProblem(copy.notSentAgain)
    else if (stateOf(invitation) === "FAILED") {
      say(usersCopy.inviteDialog.done(email))
    } else say(copy.sentAgain(email))
  }

  async function cancel({ id, email }: Invitation) {
    const result = await api.delete(`/api/invitations/${id}`)
    if (!result.ok && result.error.code !== "NOT_FOUND") {
      return formProblem(result.error)
    }
    list.change((all) => all.filter((other) => other.id !== id))
    if (result.ok) say(copy.cancelled(email))
    else sayProblem(copy.gone)
  }

  function actionsFor(invitation: Invitation): RowAction[] {
    const cancelIt: RowAction = {
      key: "cancel",
      icon: TrashIcon,
      text: copy.cancel,
      danger: true,
      onPick() {
        closeOver()
        setCancelling(invitation)
      },
    }
    if (stateOf(invitation) === "SENDING") return [cancelIt]
    const again: RowAction = {
      key: "again",
      icon: Send2Icon,
      text: copy.again,
      onPick: () => void sendAgain(invitation),
      busy: sending === invitation.id,
    }
    return [again, cancelIt]
  }

  /** In the row itself for the ones that need it. */
  function againButton(invitation: Invitation) {
    if (!["FAILED", "EXPIRED"].includes(stateOf(invitation))) return null
    return (
      <Button
        size="small"
        aria-label={copy.againTo(invitation.email)}
        busy={sending === invitation.id && copy.sending}
        onClick={() => sendAgain(invitation)}
      >
        {copy.again}
      </Button>
    )
  }

  const invite = () => setInviting(true)

  return (
    <>
      <Screen
        path={path}
        info={
          list.error ? undefined : !rows ? (
            <InfoWaiting />
          ) : invitation ? (
            <InvitationInfo
              key={invitation.id}
              invitation={invitation}
              actions={actionsFor(invitation)}
            />
          ) : (
            <OpenInvitationsInfo open={rows.length} notSent={notSent} />
          )
        }
      >
        <UsersHeader onInvite={invite} />
        {list.error ? (
          <Failed title={copy.failed} onRetry={list.reload} />
        ) : rows?.length === 0 ? (
          <Blank drawing="envelope" {...copy.empty}>
            <Button onClick={invite}>
              <UserAddIcon />
              {usersCopy.invite}
            </Button>
          </Blank>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col py-3.5">
            <List
              rows={rows}
              waitingRows={4}
              columns={columnsFor(chosen, dates)}
              card={(row) => (
                <InvitationCard
                  invitation={row}
                  chosen={row.id === chosen}
                  dates={dates}
                >
                  {againButton(row)}
                </InvitationCard>
              )}
              actions={(row, place) => (
                <div className="flex items-center justify-end gap-1.5">
                  {place === "table" && againButton(row)}
                  <RowMenu name={row.email} actions={actionsFor(row)} />
                </div>
              )}
              actionsWidth="158px"
              chosen={chosen}
              onChoose={choose}
            />
          </div>
        )}
      </Screen>
      {inviting && (
        <InviteDialog
          onClose={() => setInviting(false)}
          onInvited={({ id }) => setChosen(id)}
        />
      )}
      {cancelling && (
        <ActionDialog
          title={copy.cancelDialog.title}
          text={copy.cancelDialog.text(cancelling.email)}
          keep={copy.cancelDialog.keep}
          button={copy.cancelDialog.button}
          busy={copy.cancelDialog.busy}
          risk
          row={cancelling.id}
          send={() => cancel(cancelling)}
          onClose={() => setCancelling(undefined)}
        />
      )}
    </>
  )
}

function columnsFor(
  chosen: string | undefined,
  dates: Dates
): Column<Invitation>[] {
  const { columns } = copy
  return [
    {
      key: "email",
      title: columns.email,
      waiting: 80,
      cell: (invitation) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <InvitationMark invitation={invitation} />
          <div className="min-w-0 flex-1">
            <RowName
              chosen={invitation.id === chosen}
              title={invitation.email}
            >
              {invitation.email}
            </RowName>
          </div>
        </div>
      ),
    },
    {
      key: "state",
      title: columns.state,
      width: "100px",
      waiting: 62,
      cell: (invitation) => <InvitationStatus invitation={invitation} />,
    },
    {
      key: "invited",
      title: columns.invited,
      width: "138px",
      className: "narrow:hidden",
      waiting: 74,
      cell: ({ createdAt }) => (
        <span className="tabular-nums">{dates.dayAndTime(createdAt)}</span>
      ),
    },
    {
      key: "until",
      title: columns.until,
      width: "152px",
      waiting: 74,
      cell(invitation) {
        const state = stateOf(invitation)
        const until = (
          <span className="tabular-nums">
            {state === "FAILED"
              ? copy.noLink
              : dates.dayAndTime(invitation.expiresAt)}
          </span>
        )
        return state === "SENT" ? (
          until
        ) : (
          <div className="text-muted-foreground">{until}</div>
        )
      },
    },
  ]
}

function InvitationStatus({ invitation }: { invitation: Invitation }) {
  const state = stateOf(invitation)
  return <Status tone={tones[state]}>{copy.states[state]}</Status>
}

function InvitationCard({
  invitation,
  chosen,
  dates,
  children,
}: {
  invitation: Invitation
  chosen: boolean
  dates: Dates
  children: React.ReactNode
}) {
  const invited = lowerFirst(dates.dayAndTime(invitation.createdAt))
  return (
    <>
      <InvitationMark invitation={invitation} size="card" />
      <div className="min-w-0 flex-1">
        <RowName chosen={chosen} title={invitation.email}>
          {invitation.email}
        </RowName>
        <InvitationStatus invitation={invitation} />
        <small className="block text-[13px]/4.75 text-muted-foreground tabular-nums">
          {copy.invitedOn(invited)}
        </small>
        {children && (
          <div
            className="mt-2.25"
            onClick={(event) => event.stopPropagation()}
          >
            {children}
          </div>
        )}
      </div>
    </>
  )
}
