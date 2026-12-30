"use client"

import { useQuery } from "./useQuery"

/**
 * A link that only changes what this page shows. The server isn't asked again,
 * and in a new tab it opens the same.
 */
export function QueryLink({
  change,
  ...props
}: Omit<React.ComponentProps<"a">, "href" | "onClick"> & {
  /** As for setQuery in useQuery.ts */
  change: Record<string, string | null>
}) {
  const [query, setQuery] = useQuery()
  const next = new URLSearchParams(query)
  for (const [name, value] of Object.entries(change)) {
    if (value) next.set(name, value)
    else next.delete(name)
  }
  return (
    <a
      {...props}
      href={`?${next}`}
      onClick={(event) => {
        const { ctrlKey, metaKey, shiftKey, altKey } = event
        if (ctrlKey || metaKey || shiftKey || altKey) return
        event.preventDefault()
        setQuery(change)
      }}
    />
  )
}
