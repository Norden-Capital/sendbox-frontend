"use client"

import { useEffect, useRef, useState } from "react"

import { api } from "@/components/app/api"
import { Blank, Failed } from "@/components/app/blank"
import { type Dates, lowerFirst, useDates } from "@/components/app/dates"
import { Segments } from "@/components/app/form"
import { useFrame } from "@/components/app/frameContext"
import { InfoBody, InfoWaiting } from "@/components/app/infoPanel"
import { type Column, List, Pager, RowName } from "@/components/app/list"
import { Initial, Note, Status } from "@/components/app/marks"
import { say, sayProblem } from "@/components/app/messages"
import { OwnerOnly } from "@/components/app/ownerOnly"
import { problemText } from "@/components/app/problems"
import { type RowAction, RowMenu } from "@/components/app/rowMenu"
import { Screen } from "@/components/app/screen"
import { SearchField } from "@/components/app/searchField"
import { useApi } from "@/components/app/useApi"
import { pageForAddress, pageFrom, useQuery } from "@/components/app/useQuery"
import {
  ActivityIcon,
  DocumentDownloadIcon,
  EditIcon,
  KeySquareIcon,
  Logout01Icon,
  ProfileCircleIcon,
  UserAddIcon,
  UserMinusIcon,
  UserTickIcon,
} from "@/components/icons/iconsax"
import { Button } from "@/components/ui/button"
import { fullName, type Page, type User, type UserDetails } from "@/lib/people"
import { cn } from "@/lib/utils"

import { InviteDialog } from "./inviteDialog"
import { usePeople } from "./peopleContext"
import { EverybodyInfo, UserInfo } from "./userInfo"
import { type UserDialogName, userDialogs } from "./userDialogs"
import { usersCopy as copy } from "./usersCopy"
import { UsersHeader } from "./usersHeader"
import { usersPath } from "./usersPath"

const PAGE_SIZE = 25
const FIRST_SORT = "username"

const statuses = [
  { value: "", text: copy.all },
  { value: "ACTIVE", text: copy.status.ACTIVE },
  { value: "OFF", text: copy.status.OFF },
]

const linkIsSending = (user: UserDetails) =>
  user.passwordReset?.emailStatus === "SENDING"

export function UsersPage() {
  return (
    <OwnerOnly path={usersPath}>
      <Users />
    </OwnerOnly>
  )
}

function Users() {
  const { me, view, isInfoOpen, openInfo, closeOver } = useFrame()
  const people = usePeople()
  const dates = useDates()
  const [query, setQuery] = useQuery()

  const q = query.get("q") ?? ""
  const status = query.get("status") ?? ""
  const sort = query.get("sort") ?? FIRST_SORT
  const direction = query.get("direction") === "DESC" ? "DESC" : "ASC"
  const page = pageFrom(query)
  const chosen = query.get("person")

  const filters = new URLSearchParams({ sort, direction })
  if (q) filters.set("q", q)
  if (status) filters.set("status", status)
  const list = useApi<Page<User>>(
    `/api/users?${filters}&page=${page}&size=${PAGE_SIZE}`
  )
  const details = useApi<UserDetails>(chosen ? `/api/users/${chosen}` : null, {
    unfinished: linkIsSending,
  })

  const search = useRef<HTMLInputElement>(null)
  const [dialog, setDialog] = useState<
    { name: "invite" } | { name: UserDialogName; user: User }
  >()
  const [turningOn, setTurningOn] = useState<string>()
  const [exporting, setExporting] = useState(false)

  const rows = list.data?.items
  const total = list.data?.total ?? 0
  const known = details.data?.id === chosen ? details.data : undefined
  // The row at once, the rest when it is there.
  const person = known ?? rows?.find(({ id }) => id === chosen)

  // The last page went away, for example after a search in another tab.
  const lastPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1)
  const isPastTheEnd = rows?.length === 0 && total > 0
  useEffect(() => {
    if (isPastTheEnd) setQuery({ page: pageForAddress(lastPage) }, true)
  }, [isPastTheEnd, lastPage, setQuery])

  function choose(user: User) {
    if (user.id === chosen && isInfoOpen()) {
      closeOver()
      return setQuery({ person: null }, true)
    }
    setQuery({ person: user.id }, true)
    openInfo()
  }

  function show(change: Record<string, string | null>, silent?: boolean) {
    setQuery({ page: null, ...change }, silent)
  }

  function sortBy(by: string) {
    const down = by === sort && direction === "ASC"
    show({
      sort: by === FIRST_SORT ? null : by,
      direction: down ? "DESC" : null,
    })
  }

  /** One row changes, the others stay where they are. */
  function change(user: User, changed: Partial<UserDetails>) {
    list.change(({ items, ...rest }) => ({
      ...rest,
      items: items.map((item) =>
        item.id === user.id ? { ...item, ...changed } : item
      ),
    }))
    details.change((old) => (old.id === user.id ? { ...old, ...changed } : old))
    if (changed.status) people.countActiveAgain()
  }

  function open(name: UserDialogName, user: User) {
    closeOver()
    setDialog({ name, user })
  }

  /** Needs no question: nothing is lost, and "Turn off" undoes it. */
  async function turnOn(user: User) {
    setTurningOn(user.id)
    const result = await api.post(`/api/users/${user.id}/turn-on`)
    setTurningOn(undefined)
    if (!result.ok) return sayProblem(problemText(result.error))
    change(user, { status: "ACTIVE" })
    say(copy.turnedOn(user.username))
  }

  async function exportList() {
    setExporting(true)
    const result = await api.download(
      `/api/users/export?${filters}`,
      "sendbox-users.csv"
    )
    setExporting(false)
    if (result.ok) say(copy.exported(total))
    else sayProblem(problemText(result.error))
  }

  function actionsFor(user: User): RowAction[] {
    const text = copy.actions
    const activity = {
      key: "activity",
      icon: ActivityIcon,
      text: text.activity,
      href: `/activity?person=${user.id}`,
    }
    if (user.role === "OWNER") {
      const own = {
        key: "own",
        icon: ProfileCircleIcon,
        text: text.own,
        href: "/account",
      }
      return user.id === me.id ? [own, activity] : [activity]
    }
    const dialogAction = (name: UserDialogName, icon: RowAction["icon"]) => ({
      key: name,
      icon,
      text: text[name],
      onPick: () => open(name, user),
    })
    const edit = dialogAction("edit", EditIcon)
    if (user.status === "OFF") {
      const on = {
        key: "turnOn",
        icon: UserTickIcon,
        text: text.turnOn,
        onPick: () => void turnOn(user),
        busy: turningOn === user.id,
        apart: true,
      }
      return [edit, activity, on]
    }
    return [
      edit,
      dialogAction("reset", KeySquareIcon),
      dialogAction("signOut", Logout01Icon),
      activity,
      { ...dialogAction("turnOff", UserMinusIcon), danger: true, apart: true },
    ]
  }

  const invite = () => setDialog({ name: "invite" })
  const Dialog = dialog && dialog.name !== "invite" && userDialogs[dialog.name]
  const isAlone = people.everyone === 1 && total === 1
  const exportButton = {
    busy: exporting && copy.exporting,
    onClick: exportList,
    children: (
      <>
        <DocumentDownloadIcon />
        {copy.export}
      </>
    ),
  }

  return (
    <>
      <Screen
        path={usersPath}
        arrivesOpen={chosen !== null}
        actions={
          <Button
            variant="text"
            size="text"
            disabled={!list.data}
            {...exportButton}
          />
        }
        info={
          list.error && !person ? undefined : person ? (
            <UserInfo
              key={person.id}
              user={person}
              resetLink={known?.passwordReset}
              actions={actionsFor(person)}
            />
          ) : chosen && details.error ? (
            <InfoBody>
              <Failed
                small
                title={copy.failedOne}
                onRetry={details.reload}
              />
            </InfoBody>
          ) : chosen || !list.data ? (
            <InfoWaiting />
          ) : (
            <EverybodyInfo />
          )
        }
      >
        <UsersHeader onInvite={invite}>
          <Button
            size="title"
            className="hidden phone:inline-flex"
            {...exportButton}
          />
        </UsersHeader>
        {list.error ? (
          <Failed title={copy.failed} onRetry={list.reload} />
        ) : (
          <>
            <div
              role="search"
              className="my-3.5 flex shrink-0 items-center gap-2.5 phone:flex-wrap phone:gap-2"
            >
              <SearchField
                ref={search}
                label={copy.search}
                value={q}
                onSearch={(text) => show({ q: text }, true)}
                className="w-75 phone:w-full"
              />
              <Segments
                label={copy.statusFilter}
                options={statuses}
                value={status}
                onPick={(value) => show({ status: value })}
                className="auto-cols-auto phone:w-full phone:auto-cols-fr"
              />
            </div>
            {list.data && total === 0 ? (
              q ? (
                <Blank
                  drawing="search"
                  title={copy.nobodyFound.title(q)}
                  text={copy.nobodyFound.text}
                >
                  <Button
                    onClick={() => {
                      show({ q: null })
                      search.current?.focus()
                    }}
                  >
                    {copy.nobodyFound.button}
                  </Button>
                </Blank>
              ) : (
                <Blank drawing="people" {...copy.nobodyOff} />
              )
            ) : (
              <>
                <List
                  rows={isPastTheEnd ? undefined : rows}
                  updating={list.waiting}
                  columns={columnsFor(me.id, chosen, dates, view.infoClosed)}
                  card={(user) => (
                    <UserCard
                      user={user}
                      isMe={user.id === me.id}
                      chosen={user.id === chosen}
                      dates={dates}
                    />
                  )}
                  actions={(user) => (
                    <RowMenu name={user.username} actions={actionsFor(user)} />
                  )}
                  chosen={chosen}
                  onChoose={choose}
                  sorting={{ by: sort, down: direction === "DESC" }}
                  onSort={sortBy}
                />
                {isAlone ? (
                  <Blank drawing="people" {...copy.onlyYou}>
                    <Button onClick={invite}>
                      <UserAddIcon />
                      {copy.invite}
                    </Button>
                  </Blank>
                ) : (
                  rows?.length !== undefined &&
                  !isPastTheEnd && (
                    <Pager
                      page={page}
                      size={PAGE_SIZE}
                      total={total}
                      onPage={(next) => setQuery({ page: pageForAddress(next) })}
                    />
                  )
                )}
              </>
            )}
          </>
        )}
      </Screen>
      {dialog?.name === "invite" && (
        <InviteDialog onClose={() => setDialog(undefined)} />
      )}
      {Dialog && (
        <Dialog
          user={dialog.user}
          openLink={known?.id === dialog.user.id ? known.passwordReset : null}
          onChanged={(changed) => change(dialog.user, changed)}
          onClose={() => setDialog(undefined)}
        />
      )}
    </>
  )
}

function columnsFor(
  myId: string,
  chosen: string | null,
  dates: Dates,
  infoClosed: boolean
): Column<User>[] {
  const { columns } = copy
  return [
    {
      key: "username",
      title: columns.username,
      sorts: true,
      width: "26%",
      waiting: 70,
      cell: (user) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <Initial name={user.username} off={user.status === "OFF"} />
          <div className="min-w-0 flex-1">
            <UserName
              user={user}
              isMe={user.id === myId}
              chosen={user.id === chosen}
            />
            {fullName(user) && (
              <small className="block truncate text-[12.5px]/4.25 text-muted-foreground">
                {fullName(user)}
              </small>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "email",
      title: columns.email,
      sorts: true,
      waiting: 78,
      cell: ({ email, status }) => (
        <div
          title={email}
          className={cn(
            "truncate",
            status === "OFF" && "text-muted-foreground"
          )}
        >
          {email}
        </div>
      ),
    },
    {
      key: "role",
      title: columns.role,
      sorts: true,
      width: "76px",
      className: "narrow:hidden",
      waiting: 60,
      cell: ({ role }) => copy.role[role],
    },
    {
      key: "status",
      title: columns.status,
      sorts: true,
      width: "104px",
      waiting: 62,
      cell: (user) => <UserStatus user={user} />,
    },
    {
      key: "lastSignInAt",
      title: columns.lastSignInAt,
      sorts: true,
      width: "140px",
      waiting: 74,
      cell: ({ lastSignInAt }) =>
        lastSignInAt ? (
          <span className="tabular-nums">{dates.dayAndTime(lastSignInAt)}</span>
        ) : (
          <span className="text-muted-foreground">{copy.never}</span>
        ),
    },
    {
      key: "createdAt",
      title: columns.createdAt,
      sorts: true,
      width: "108px",
      // Beside the info panel there is only room for it on a wide window.
      className: cn("narrow:hidden", !infoClosed && "not-wide:hidden"),
      waiting: 60,
      cell: ({ createdAt }) => (
        <span className="tabular-nums">{dates.day(createdAt)}</span>
      ),
    },
  ]
}

function UserCard({
  user,
  isMe,
  chosen,
  dates,
}: {
  user: User
  isMe: boolean
  chosen: boolean
  dates: Dates
}) {
  const lastSignIn = user.lastSignInAt
    ? copy.lastSignIn(lowerFirst(dates.dayAndTime(user.lastSignInAt)))
    : copy.neverSignedIn
  return (
    <>
      <Initial
        name={user.username}
        size="card"
        off={user.status === "OFF"}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <UserName user={user} isMe={isMe} chosen={chosen} />
          </div>
          <UserStatus user={user} />
        </div>
        <small className="block truncate text-[13px]/4.75 text-muted-foreground">
          {user.email}
        </small>
        <small className="block text-[13px]/4.75 text-muted-foreground tabular-nums">
          {user.role === "OWNER" && `${copy.role.OWNER} · `}
          {lastSignIn}
        </small>
      </div>
    </>
  )
}

function UserName({
  user: { username, status },
  isMe,
  chosen,
}: {
  user: User
  isMe: boolean
  chosen: boolean
}) {
  return (
    <div className="flex min-w-0 items-center">
      <RowName
        chosen={chosen}
        className={status === "OFF" ? "text-muted-foreground" : undefined}
      >
        {username}
      </RowName>
      {isMe && <Note>{copy.you}</Note>}
    </div>
  )
}

function UserStatus({ user: { status } }: { user: User }) {
  return (
    <Status tone={status === "ACTIVE" ? "green" : "off"}>
      {copy.status[status]}
    </Status>
  )
}
