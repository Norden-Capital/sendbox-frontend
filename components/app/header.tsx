"use client"

import Link from "next/link"

import { Mark } from "@/components/brand/wordmark"
import { fullName } from "@/lib/people"

import { appCopy } from "./appCopy"
import { appPages } from "./appPages"
import { useFrame } from "./frameContext"
import { HeaderPart } from "./headerPart"
import { NewsPanel } from "./newsPanel"
import { PageTile } from "./tile"

export function Header() {
  return (
    <header className="flex shrink-0 items-center px-(--edge) pt-(--edge)">
      <p className="flex shrink-0 items-center gap-2 text-[19px]/none text-ink">
        <Mark className="h-7" />
        SENDBOX
      </p>
      <HeaderPart />
      <div className="ml-auto flex min-w-0 items-center gap-4.25 pl-4.25">
        <Account />
        <div className="flex gap-1">
          <NewsPanel />
          <PageTile
            {...appPages.account}
            name={appCopy.settings}
            side="bottom"
            className="text-ink"
          />
        </div>
      </div>
    </header>
  )
}

/** Who is signed in, and the way to their account. */
function Account() {
  const { me } = useFrame()
  const name = fullName(me) || me.username
  return (
    <Link
      href={appPages.account.path}
      className="group flex max-w-50 min-w-0 items-center gap-1.75 rounded-xl outline-offset-2 outline-ring focus-visible:outline-2"
    >
      <span
        aria-hidden
        className="tile grid size-(--tile-size) shrink-0 place-items-center text-base/none text-ink uppercase group-hover:tile-lit"
      >
        {[...name][0]}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13.5px]/4.5 text-ink">
          {name}
        </span>{" "}
        <span className="mt-0.75 block truncate text-[11.5px]/3.5 text-muted-foreground">
          {appCopy.roles[me.role]}
        </span>
      </span>
    </Link>
  )
}
