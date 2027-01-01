"use client"

import { Menu } from "@base-ui/react/menu"
import { Fragment } from "react"

import { useFrame } from "@/components/app/frameContext"
import { QueryLink } from "@/components/app/queryLink"
import {
  ArrowLeft2Icon,
  FolderIcon,
  ThreeDotsMoreIcon,
} from "@/components/icons/iconsax"
import type { PlaceId, Step } from "@/lib/folders"
import { cn } from "@/lib/utils"

import { foldersCopy } from "./foldersCopy"
import { openFolder } from "./placeQuery"
import { dropOf } from "./useItemDrag"

/** With more steps than this, those in the middle go into a menu. */
const most = 3

const crumb =
  "block max-w-52 truncate rounded-lg px-2 py-1 outline-ring focus-visible:outline-2"

/** The way from the top to the open folder. Things can be dropped on each step. */
export function Crumbs({
  path,
  over,
  heading,
}: {
  path: Step[]
  /** What would take the things in the hand now */
  over?: PlaceId
  heading: React.Ref<HTMLHeadingElement>
}) {
  const before = path.slice(0, -1)
  const inMenu = before.length > most - 1 ? before.slice(0, -1) : []
  const shown = before.slice(inMenu.length)
  const here = path.at(-1)
  const title = (
    <h1
      ref={heading}
      tabIndex={-1}
      title={here?.name}
      className={cn(crumb, "max-w-80 text-ink focus-visible:outline-none")}
    >
      {here?.name ?? foldersCopy.top}
    </h1>
  )
  return (
    <nav aria-label={foldersCopy.path} className="-ml-2 min-w-0 text-[17px]/6">
      <ol className="flex min-w-0 items-center">
        {here && (
          <li className="shrink-0">
            <StepLink id={null} name={foldersCopy.top} over={over} />
          </li>
        )}
        {inMenu.length > 0 && (
          <Fragment>
            <Between />
            <li className="shrink-0">
              <MiddleMenu steps={inMenu} />
            </li>
          </Fragment>
        )}
        {shown.map(({ id, name }) => (
          <Fragment key={id}>
            <Between />
            <li className="min-w-0">
              <StepLink id={id} name={name} over={over} />
            </li>
          </Fragment>
        ))}
        {here && <Between />}
        <li aria-current="page" className="min-w-0">
          {title}
        </li>
      </ol>
    </nav>
  )
}

function StepLink({ id, name, over }: { id: PlaceId; name: string; over?: PlaceId }) {
  return (
    <QueryLink
      change={openFolder(id)}
      draggable={false}
      title={name}
      {...dropOf(id)}
      className={cn(
        crumb,
        over === id
          ? "bg-pick text-white"
          : "text-muted-foreground hover:bg-hover hover:text-ink"
      )}
    >
      {name}
    </QueryLink>
  )
}

function Between() {
  return (
    <li aria-hidden className="shrink-0 text-muted-foreground">
      <ArrowLeft2Icon className="size-3.5 rotate-180" />
    </li>
  )
}

function MiddleMenu({ steps }: { steps: Step[] }) {
  const { popups } = useFrame()
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={foldersCopy.between}
        className={cn(
          crumb,
          "grid size-8 cursor-pointer place-items-center px-0 py-0 text-muted-foreground hover:bg-hover hover:text-ink data-popup-open:bg-hover"
        )}
      >
        <ThreeDotsMoreIcon className="size-5" />
      </Menu.Trigger>
      <Menu.Portal container={popups}>
        <Menu.Positioner align="start" sideOffset={6} className="z-30 outline-none">
          <Menu.Popup className="popup max-w-75 min-w-40 p-1 outline-none">
            {steps.map(({ id, name }) => (
              <Menu.Item
                key={id}
                render={<QueryLink change={openFolder(id)} />}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-foreground outline-none data-highlighted:bg-hover data-highlighted:text-ink"
              >
                <FolderIcon className="size-4.5 shrink-0 text-icon" />
                <span className="truncate">{name}</span>
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
