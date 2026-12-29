"use client"

import { Combobox } from "@base-ui/react/combobox"
import { useEffect, useRef, useState } from "react"

import { appCopy } from "@/components/app/appCopy"
import { control } from "@/components/app/form"
import { useFrame } from "@/components/app/frameContext"
import { Initial } from "@/components/app/marks"
import { useApi } from "@/components/app/useApi"
import {
  ArrowDown02Icon,
  SearchNormalIcon,
  TickCircleIcon,
} from "@/components/icons/iconsax"
import { usersCopy } from "@/components/users/usersCopy"
import type { Page, User } from "@/lib/people"
import { cn } from "@/lib/utils"

import { activityCopy } from "./activityCopy"

const copy = activityCopy.filters
const PAUSE_MS = 250

type Person = Pick<User, "id" | "username">
const everyone: Person = { id: "", username: copy.everyone }

/** Finds somebody by a few letters of their username, name or email. */
export function PersonFilter({
  person,
  onPick,
  className,
}: {
  person?: Person
  /** Nothing for everyone. */
  onPick: (id: string | null) => void
  className?: string
}) {
  const { popups } = useFrame()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [q, setQ] = useState("")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const found = useApi<Page<User>>(
    open
      ? `/api/users?${new URLSearchParams({ q, sort: "username", direction: "ASC", size: "8" })}`
      : null
  )
  const people: Person[] = found.data?.items ?? []

  function search(next: string) {
    setText(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setQ(next.trim()), PAUSE_MS)
  }

  return (
    <Combobox.Root<Person>
      items={q ? people : [everyone, ...people]}
      // The API does the searching.
      filter={null}
      value={person ?? everyone}
      onValueChange={(next) => onPick(next?.id || null)}
      itemToStringLabel={({ username }) => username}
      isItemEqualToValue={(a, b) => a.id === b.id}
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        clearTimeout(timer.current)
        setText("")
        setQ("")
      }}
      inputValue={text}
      onInputValueChange={(next, { reason }) => {
        if (reason === "input-change" || reason === "input-clear") search(next)
      }}
      autoHighlight
    >
      <Combobox.Trigger
        aria-label={`${copy.person}: ${(person ?? everyone).username}`}
        className={cn(
          control,
          "relative w-44 cursor-pointer truncate pr-8.5 text-left",
          className
        )}
      >
        {(person ?? everyone).username}
        <ArrowDown02Icon className="absolute top-1/2 right-2.5 size-3.75 -translate-y-1/2 text-foreground" />
      </Combobox.Trigger>
      <Combobox.Portal container={popups}>
        <Combobox.Positioner align="start" sideOffset={6} className="z-50">
          <Combobox.Popup
            aria-label={copy.findPerson}
            className="w-61 rounded-[14px] bg-popover p-1.25 shadow-popup outline-none"
          >
            <div className="relative m-0.25 mb-1.25 flex items-center">
              <SearchNormalIcon className="pointer-events-none absolute left-2.75 size-4 text-muted-foreground" />
              <Combobox.Input
                aria-label={copy.findPerson}
                placeholder={copy.findPerson}
                className={cn(control, "pl-8.5 phone:h-11")}
              />
            </div>
            <Combobox.Empty className="px-2.25 py-1.5 text-[13px] wrap-anywhere text-muted-foreground empty:hidden">
              {found.error
                ? appCopy.failedText
                : found.data &&
                  !found.waiting &&
                  usersCopy.nobodyFound.title(q)}
            </Combobox.Empty>
            <Combobox.List className="max-h-80 overflow-y-auto outline-none">
              {(item: Person) => (
                <Combobox.Item
                  key={item.id}
                  value={item}
                  className="flex h-8.25 cursor-pointer items-center gap-2.5 rounded-lg px-2.25 text-[13px] font-medium outline-none data-highlighted:bg-accent data-highlighted:text-ink phone:h-11 phone:text-[15px]"
                >
                  {item.id && <Initial name={item.username} size="small" />}
                  <span className="flex-1 truncate">{item.username}</span>
                  <Combobox.ItemIndicator>
                    <TickCircleIcon className="size-4 text-blue" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
