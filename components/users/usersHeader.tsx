"use client"

import { Select } from "@base-ui/react/select"

import { useFrame } from "@/components/app/frameContext"
import { QuerySearch } from "@/components/app/querySearch"
import { adminPages } from "@/components/admin/adminPages"
import { ArrowLeft2Icon, TickCircleIcon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import { usersCopy } from "./usersCopy"
import { type Show, useSearchable, useShown } from "./usersShown"

const items = Object.entries(usersCopy.shows).map(([value, label]) => ({
  value: value as Show,
  label,
}))

/** The search and the filter, as soon as there is more than one person. */
export function UsersHeader({ here }: { here: string }) {
  const { me } = useFrame()
  const searchable = useSearchable()
  const isHere = here === adminPages.users.path && me.role === "OWNER"
  if (!isHere || searchable === false) return null
  return (
    <div
      role="search"
      className={cn(
        "flex min-w-0 flex-1 items-center gap-4 pl-6",
        // Together with the empty badges
        searchable === undefined && "badge-late"
      )}
    >
      <QuerySearch label={usersCopy.search} className="w-85 shrink" />
      <Filter />
    </div>
  )
}

function Filter() {
  const { popups } = useFrame()
  const { show, setShow } = useShown()
  return (
    <Select.Root
      items={items}
      value={show}
      onValueChange={(next) => next && setShow(next)}
    >
      <Select.Trigger
        aria-label={usersCopy.filter}
        className="tile flex h-(--tile-size) shrink-0 cursor-pointer items-center gap-2 pr-3 pl-3.5 text-sm/5 text-ink outline-offset-2 outline-ring hover:tile-lit focus-visible:outline-2 data-popup-open:tile-lit"
      >
        <Select.Value />
        <ArrowLeft2Icon className="size-3.5 -rotate-90" />
      </Select.Trigger>
      <Select.Portal container={popups}>
        <Select.Positioner
          align="start"
          sideOffset={6}
          alignItemWithTrigger={false}
          className="z-30"
        >
          <Select.Popup className="flyout grid w-47.5 gap-0.5 p-1.5">
            {items.map(({ value, label }) => (
              <Select.Item
                key={value}
                value={value}
                className="flex h-9.5 cursor-pointer items-center justify-between rounded-[9px] px-2.75 text-[13.5px]/5 outline-none data-highlighted:bg-hover data-highlighted:text-ink data-selected:chosen"
              >
                <Select.ItemText>{label}</Select.ItemText>
                <Select.ItemIndicator>
                  <TickCircleIcon className="size-4.5" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
