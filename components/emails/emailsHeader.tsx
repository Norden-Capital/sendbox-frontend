"use client"

import Link from "next/link"

import { segment, segments } from "@/components/app/segments"
import { SearchNormalIcon } from "@/components/icons/iconsax"

import { emailsCopy } from "./emailsCopy"
import { emailsPages } from "./emailsPages"
import { searchPreBuilt, usePreBuiltSearch } from "./preBuiltSearch"

const { tabs, preBuilt } = emailsCopy

/** Saved or Pre-built, and on Pre-built also the search. */
export function EmailsHeader({ here }: { here: string }) {
  if (here !== emailsPages.saved && here !== emailsPages.preBuilt) return null
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 pl-6">
      <nav aria-label={tabs.label} className={`tile ${segments}`}>
        <Tab here={here} path={emailsPages.saved} name={tabs.saved} />
        <Tab here={here} path={emailsPages.preBuilt} name={tabs.preBuilt} />
      </nav>
      {here === emailsPages.preBuilt && <Search />}
    </div>
  )
}

function Tab({ here, path, name }: { here: string; path: string; name: string }) {
  return (
    <Link
      href={path}
      aria-current={here === path ? "page" : undefined}
      className={segment}
    >
      {name}
    </Link>
  )
}

function Search() {
  const name = usePreBuiltSearch()
  return (
    <span className="relative ml-2 max-w-105 min-w-0 flex-1">
      <SearchNormalIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4.25 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        aria-label={preBuilt.search}
        placeholder={preBuilt.search}
        value={name}
        onChange={(event) => searchPreBuilt(event.target.value)}
        autoComplete="off"
        spellCheck={false}
        className="tile h-(--tile-size) w-full pr-4 pl-10.25 text-ink outline-ring placeholder:text-muted-foreground hover:tile-lit focus-visible:outline-2 [&::-webkit-search-cancel-button]:hidden"
      />
    </span>
  )
}
