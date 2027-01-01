"use client"

import { useEffect, useRef } from "react"

import { SearchField } from "./searchField"
import { useQuery } from "./useQuery"

const PAUSE_MS = 250

/**
 * The search of a page that keeps it in its address, as `q`. Looks while somebody
 * types, after a short pause, and starts again on the first page.
 */
export function QuerySearch({
  label,
  className,
}: {
  label: string
  className?: string
}) {
  const [query, setQuery] = useQuery()
  const search = query.get("q") ?? ""
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sent = useRef(search)

  // Changed from elsewhere, such as "back" or "Show everybody".
  useEffect(() => {
    if (search === sent.current || !input.current) return
    clearTimeout(timer.current)
    sent.current = input.current.value = search
  }, [search])

  useEffect(() => () => clearTimeout(timer.current), [])

  function look() {
    clearTimeout(timer.current)
    const text = input.current?.value.trim() ?? ""
    if (text === sent.current) return
    sent.current = text
    setQuery({ q: text, page: null }, true)
  }

  return (
    <SearchField
      ref={input}
      label={label}
      defaultValue={search}
      maxLength={100}
      onChange={() => {
        clearTimeout(timer.current)
        timer.current = setTimeout(look, PAUSE_MS)
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") look()
      }}
      className={className}
    />
  )
}
