"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { adminPages } from "@/components/admin/adminPages"

import { appCopy } from "./appCopy"
import { appPages, pagesFor } from "./appPages"
import { useFrame } from "./frameContext"
import { SignOutTile } from "./signOutTile"
import { PageTile } from "./tile"

/** The tiles of the main group. For another one, add its page here. */
const mainPages = [appPages.dashboard, appPages.emails, appPages.admin]

/**
 * A column of tiles, and beside it the pages of the tile that is open, if it has
 * more than one. The first group starts lower, and closer in a low window: all of
 * them fit from 320 px on, and below that the column scrolls.
 */
export function Sidebar() {
  const { me } = useFrame()
  return (
    <nav
      aria-label={appCopy.sidebar}
      className="flex flex-col overflow-y-auto px-(--edge) pb-(--edge) [scrollbar-width:none]"
    >
      <div className="min-h-2.5 shrink basis-24" />
      <div className="flex shrink-0 gap-3">
        <ul className="grid gap-1">
          {pagesFor(me.role, mainPages).map(({ name, path, Icon }) => (
            <li key={path}>
              <PageTile name={name} path={path} Icon={Icon} />
            </li>
          ))}
        </ul>
        {me.role === "OWNER" && <AdminColumn />}
      </div>
      <div className="min-h-2.5 flex-1" />
      <ul className="grid shrink-0 gap-1">
        <li>
          <PageTile {...appPages.help} />
        </li>
        <li>
          <SignOutTile />
        </li>
      </ul>
    </nav>
  )
}

/** Only for the owner: a member who types the address gets no way further in. */
function AdminColumn() {
  const here = usePathname()
  const { name, path } = appPages.admin
  if (here !== path && !here.startsWith(`${path}/`)) return null
  return (
    <ul aria-label={name} className="grid w-29 content-start gap-1">
      {Object.values(adminPages).map(({ name, path, Icon }) => (
        <li key={path}>
          <Link
            href={path}
            aria-current={path === here ? "page" : undefined}
            className="flex h-(--tile-size) items-center gap-2.5 rounded-xl px-3 text-sm/5 text-foreground outline-offset-2 outline-ring hover:text-ink focus-visible:outline-2 aria-[current=page]:bg-(--tile-hover) aria-[current=page]:text-ink"
          >
            <Icon className="size-4.5 shrink-0 text-icon" />
            {name}
          </Link>
        </li>
      ))}
    </ul>
  )
}
