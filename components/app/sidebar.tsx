"use client"

import { appCopy } from "./appCopy"
import { appPages, pagesFor } from "./appPages"
import { useFrame } from "./frameContext"
import { SignOutTile } from "./signOutTile"
import { PageTile } from "./tile"

/** The tiles of the main group. For another one, add its page here. */
const mainPages = [appPages.dashboard, appPages.emails, appPages.admin]

/**
 * A column of tiles. Its first group starts lower, and closer in a low window:
 * all of them fit from 320 px on, and below that the column scrolls.
 */
export function Sidebar() {
  const { me } = useFrame()
  return (
    <nav
      aria-label={appCopy.sidebar}
      className="flex flex-col overflow-y-auto px-(--edge) pb-(--edge) [scrollbar-width:none]"
    >
      <div className="min-h-2.5 shrink basis-24" />
      <ul className="grid shrink-0 gap-1">
        {pagesFor(me.role, mainPages).map(({ name, path, Icon }) => (
          <li key={path}>
            <PageTile name={name} path={path} Icon={Icon} />
          </li>
        ))}
      </ul>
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
