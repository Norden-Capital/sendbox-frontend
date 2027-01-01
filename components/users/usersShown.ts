"use client"

import { useSyncExternalStore } from "react"

import { useQuery } from "@/components/app/useQuery"

/**
 * Who the Users page shows. The search and the filter are in the header and the
 * people on the page, so both take it from the address.
 */
export type Show = "everybody" | "active" | "off" | "invited"

const shows: Show[] = ["everybody", "active", "off", "invited"]

export function useShown() {
  const [query, setQuery] = useQuery()
  const search = query.get("q") ?? ""
  const show = shows.find((show) => show === query.get("show")) ?? "everybody"
  return {
    search,
    show,
    setSearch: (search: string) => setQuery({ q: search }, true),
    setShow: (show: Show) => setQuery({ show: show === "everybody" ? null : show }),
    showEverybody: () => setQuery({ q: null, show: null }),
  }
}

/** With only the owner on the page, there is nothing to look for. First nobody knows. */
let searchable: boolean | undefined
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useSearchable() {
  return useSyncExternalStore(
    subscribe,
    () => searchable,
    () => undefined
  )
}

export function setSearchable(now: boolean) {
  searchable = now
  listeners.forEach((listener) => listener())
}
