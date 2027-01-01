"use client"

import Link from "next/link"

import { QuerySearch } from "@/components/app/querySearch"
import { SearchField } from "@/components/app/searchField"
import { segment, segments } from "@/components/app/segments"
import { foldersCopy } from "@/components/folders/foldersCopy"

import { emailsCopy } from "./emailsCopy"
import { emailsPages } from "./emailsPages"
import { searchPreBuilt, usePreBuiltSearch } from "./preBuiltSearch"
import { useSearchable } from "./searchable"

const { tabs, preBuilt } = emailsCopy

/** Saved or Pre-built, and the search of each. */
export function EmailsHeader({ here }: { here: string }) {
  const searchable = useSearchable()
  if (here !== emailsPages.saved && here !== emailsPages.preBuilt) return null
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 pl-6">
      <nav aria-label={tabs.label} className={`tile ${segments}`}>
        <Tab here={here} path={emailsPages.saved} name={tabs.saved} />
        <Tab here={here} path={emailsPages.preBuilt} name={tabs.preBuilt} />
      </nav>
      {here === emailsPages.preBuilt && <Search />}
      {here === emailsPages.saved && searchable && (
        <QuerySearch
          label={foldersCopy.search.label}
          className="ml-2 max-w-105 flex-1"
        />
      )}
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
    <SearchField
      label={preBuilt.search}
      value={name}
      onChange={(event) => searchPreBuilt(event.target.value)}
      className="ml-2 max-w-105 flex-1"
    />
  )
}
