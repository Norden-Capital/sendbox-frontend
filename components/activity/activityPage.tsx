"use client"

import { useEffect, useRef, useState } from "react"

import { appCopy } from "@/components/app/appCopy"
import { Blank, Failed } from "@/components/app/blank"
import { type Dates, useDates } from "@/components/app/dates"
import { keepFocus } from "@/components/app/focus"
import { Select } from "@/components/app/form"
import { useFrame } from "@/components/app/frameContext"
import { InfoWaiting } from "@/components/app/infoPanel"
import { IpAddress } from "@/components/app/ipAddress"
import { type Column, List, Pager, RowName } from "@/components/app/list"
import { Mark } from "@/components/app/marks"
import { OwnerOnly } from "@/components/app/ownerOnly"
import { PageTitle, Screen } from "@/components/app/screen"
import { useApi } from "@/components/app/useApi"
import { pageForAddress, pageFrom, useQuery } from "@/components/app/useQuery"
import { ActivityIcon, Setting2Icon } from "@/components/icons/iconsax"
import { Button } from "@/components/ui/button"
import type { LogLine, Page, UserDetails } from "@/lib/people"
import { cn } from "@/lib/utils"

import { activityCopy as copy } from "./activityCopy"
import { type DateRange, DatesDialog } from "./datesDialog"
import { EntriesInfo, EntryInfo } from "./entryInfo"
import { entryText } from "./entryText"
import { PersonFilter } from "./personFilter"

const PAGE_SIZE = 25

const path = [
  { icon: Setting2Icon, text: appCopy.frame.manage },
  { icon: ActivityIcon, text: copy.title },
]

/** How many days before today each choice starts. */
const spans: Record<string, { text: string; daysAgo: number }> = {
  today: { text: copy.filters.today, daysAgo: 0 },
  week: { text: copy.filters.week, daysAgo: 6 },
  month: { text: copy.filters.month, daysAgo: 29 },
}

const noFilters = {
  action: null,
  person: null,
  time: null,
  from: null,
  to: null,
  page: null,
}

export function ActivityPage() {
  return (
    <OwnerOnly path={path}>
      <Activity />
    </OwnerOnly>
  )
}

function Activity() {
  const { isInfoOpen, openInfo, closeOver } = useFrame()
  const dates = useDates()
  const [query, setQuery] = useQuery()
  const [chosen, setChosen] = useState<number>()
  const [choosingDates, setChoosingDates] = useState(false)
  const firstFilter = useRef<HTMLSelectElement>(null)

  const action = query.get("action") ?? ""
  const personId = query.get("person")
  const range = rangeFrom(query)
  const time = range ? "range" : (query.get("time") ?? "")
  const page = pageFrom(query)
  const isFiltered = Boolean(action || personId || time)

  const person = useApi<UserDetails>(personId ? `/api/users/${personId}` : null)

  const span = timeSpan(dates, time, range)
  const filters = new URLSearchParams({
    page: String(page),
    size: String(PAGE_SIZE),
    ...span,
  })
  if (action) filters.set("action", action)
  if (personId) filters.set("userId", personId)
  const log = useApi<Page<LogLine>>(span && `/api/activity?${filters}`)

  const rows = log.data?.items
  const total = log.data?.total ?? 0
  const line = rows?.find(({ id }) => id === chosen)

  const lastPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1)
  const isPastTheEnd = rows?.length === 0 && total > 0
  useEffect(() => {
    if (isPastTheEnd) setQuery({ page: pageForAddress(lastPage) }, true)
  }, [isPastTheEnd, lastPage, setQuery])

  function filter(change: Record<string, string | null>) {
    setChosen(undefined)
    setQuery({ page: null, ...change })
  }

  function clear() {
    filter(noFilters)
    firstFilter.current?.focus()
  }

  function pickTime(value: string) {
    if (value === "dates") return setChoosingDates(true)
    filter({ time: value, from: null, to: null })
  }

  function choose({ id }: LogLine) {
    if (id === chosen && isInfoOpen()) {
      closeOver()
      return setChosen(undefined)
    }
    setChosen(id)
    openInfo()
  }

  const filterStyle = (on: boolean) =>
    cn(
      "h-9 bg-popover",
      on &&
        "border-blue-line bg-linear-to-r from-blue-soft to-blue-soft hover:border-blue-line"
    )
  const clearButton = (
    <Button onClick={clear}>{copy.filters.clear}</Button>
  )

  return (
    <>
      <Screen
        path={path}
        info={
          log.error ? undefined : !log.data ? (
            <InfoWaiting />
          ) : line ? (
            <EntryInfo
              key={line.id}
              line={line}
              onShowAll={(id) => {
                closeOver()
                filter({ ...noFilters, person: id })
                // The button that was used is gone.
                keepFocus()
              }}
            />
          ) : (
            <EntriesInfo total={total} />
          )
        }
      >
        <PageTitle title={copy.title} lead={copy.lead} />
        {log.error ? (
          <Failed title={copy.failed} onRetry={log.reload} />
        ) : (
          <>
            <div
              role="search"
              className="my-3.5 flex shrink-0 items-center gap-2.5 phone:flex-wrap phone:gap-2"
            >
              <Select
                ref={firstFilter}
                aria-label={copy.columns.what}
                value={action}
                onChange={(event) => filter({ action: event.target.value })}
                boxClassName="w-auto phone:flex-[1_1_140px]"
                className={filterStyle(action !== "")}
              >
                <option value="">{copy.filters.everything}</option>
                {Object.entries(copy.actions).map(([group, actions]) => (
                  <optgroup key={group} label={group}>
                    {Object.entries(actions).map(([value, text]) => (
                      <option key={value} value={value}>
                        {text}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </Select>
              <PersonFilter
                person={
                  personId
                    ? {
                        id: personId,
                        username:
                          person.data?.id === personId
                            ? person.data.username
                            : "…",
                      }
                    : undefined
                }
                onPick={(id) => filter({ person: id })}
                className={cn(
                  filterStyle(personId !== null),
                  "phone:flex-[1_1_140px]"
                )}
              />
              <Select
                aria-label={copy.columns.when}
                value={time}
                onChange={(event) => pickTime(event.target.value)}
                boxClassName="w-auto phone:flex-[1_1_140px]"
                className={filterStyle(time !== "")}
              >
                <option value="">{copy.filters.anyTime}</option>
                {Object.entries(spans).map(([value, { text }]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
                {range && (
                  <option value="range">
                    {copy.range(
                      dates.fromField(range.from),
                      dates.fromField(range.to)
                    )}
                  </option>
                )}
                <option value="dates">{copy.filters.dates}</option>
              </Select>
              {isFiltered && (
                <Button variant="text" size="text" onClick={clear}>
                  {copy.filters.clear}
                </Button>
              )}
            </div>
            {log.data && total === 0 ? (
              <Blank drawing="log" {...copy.empty}>
                {isFiltered && clearButton}
              </Blank>
            ) : (
              <>
                <List
                  rows={isPastTheEnd ? undefined : rows}
                  updating={log.waiting}
                  tall
                  columns={columnsFor(chosen, dates)}
                  card={(row) => (
                    <EntryCard
                      line={row}
                      chosen={row.id === chosen}
                      dates={dates}
                    />
                  )}
                  chosen={chosen}
                  onChoose={choose}
                />
                {rows && !isPastTheEnd && (
                  <Pager
                    page={page}
                    size={PAGE_SIZE}
                    total={total}
                    onPage={(next) => {
                      setChosen(undefined)
                      setQuery({ page: pageForAddress(next) })
                    }}
                  />
                )}
              </>
            )}
          </>
        )}
      </Screen>
      {choosingDates && (
        <DatesDialog
          dates={dates}
          range={range}
          onPick={(picked) => filter({ time: null, ...picked })}
          onClose={() => setChoosingDates(false)}
        />
      )}
    </>
  )
}

/** Two days from the address, unless somebody typed nonsense there. */
function rangeFrom(query: URLSearchParams): DateRange | undefined {
  const [from, to] = [query.get("from") ?? "", query.get("to") ?? ""]
  const isDay = (text: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text))
  return isDay(from) && isDay(to) ? { from, to } : undefined
}

/** For the API, or null while it isn't known yet what day it is here. */
function timeSpan(
  dates: Dates,
  time: string,
  range?: DateRange
): Record<string, string> | null {
  if (range) {
    return { from: dates.startOf(range.from), to: dates.startOf(range.to, 1) }
  }
  if (!spans[time]) return {}
  const first = dates.todayForField(spans[time].daysAgo)
  return first ? { from: dates.startOf(first) } : null
}

function columnsFor(
  chosen: number | undefined,
  dates: Dates
): Column<LogLine>[] {
  const { columns } = copy
  return [
    {
      key: "what",
      title: columns.what,
      waiting: 72,
      cell: (line) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <Entry line={line} chosen={line.id === chosen} />
        </div>
      ),
    },
    {
      key: "ip",
      title: columns.ip,
      width: "156px",
      waiting: 60,
      cell: ({ ip }) => (
        <div className="text-[12.5px]/4.25 wrap-anywhere text-muted-foreground tabular-nums">
          {ip ? <IpAddress>{ip}</IpAddress> : copy.noIp}
        </div>
      ),
    },
    {
      key: "when",
      title: columns.when,
      width: "140px",
      waiting: 64,
      cell: ({ createdAt }) => (
        <span className="tabular-nums">{dates.dayAndTime(createdAt)}</span>
      ),
    },
  ]
}

function Entry({
  line,
  chosen,
  size,
  children,
}: {
  line: LogLine
  chosen: boolean
  size?: "card"
  children?: React.ReactNode
}) {
  const { icon, text, small } = entryText(line)
  return (
    <>
      <Mark icon={icon} size={size} amber={line.action === "EMAIL_FAILED"} />
      <div className="min-w-0 flex-1">
        <RowName chosen={chosen} sentence>
          {text}
        </RowName>
        {small && (
          <small className="block text-[12.5px]/4.25 text-muted-foreground phone:text-[13px]/4.75">
            {small}
          </small>
        )}
        {children}
      </div>
    </>
  )
}

function EntryCard({
  line,
  chosen,
  dates,
}: {
  line: LogLine
  chosen: boolean
  dates: Dates
}) {
  return (
    <Entry line={line} chosen={chosen} size="card">
      <small className="block text-[13px]/4.75 text-muted-foreground tabular-nums">
        {dates.dayAndTime(line.createdAt)}
      </small>
    </Entry>
  )
}
