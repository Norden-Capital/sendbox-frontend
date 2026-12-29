"use client"

import { useSearchParams } from "next/navigation"
import { useCallback } from "react"

/**
 * What a list shows is kept in the address: "back" undoes a filter, and a
 * reload shows the same again.
 */
export function useQuery() {
  const query = useSearchParams()

  /** An empty value leaves the address. `silent` adds no step for "back". */
  const setQuery = useCallback(
    (change: Record<string, string | null | undefined>, silent = false) => {
      const next = new URLSearchParams(location.search)
      for (const [name, value] of Object.entries(change)) {
        if (value) next.set(name, value)
        else next.delete(name)
      }
      const address = next.size ? `?${next}` : location.pathname
      if (silent) history.replaceState(null, "", address)
      else history.pushState(null, "", address)
    },
    []
  )

  return [query, setQuery] as const
}

/** The page number in the address starts at 1, the API's at 0. */
export function pageFrom(query: URLSearchParams) {
  const page = Math.trunc(Number(query.get("page"))) - 1
  return page > 0 ? page : 0
}

export const pageForAddress = (page: number) =>
  page > 0 ? String(page + 1) : null
