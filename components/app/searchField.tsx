"use client"

import { useEffect, useRef } from "react"

import { SearchNormalIcon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import { control } from "./form"

const PAUSE_MS = 250

/** Searches while somebody types, after a short pause. */
export function SearchField({
  ref: input,
  label,
  value,
  onSearch,
  className,
}: {
  ref: React.RefObject<HTMLInputElement | null>
  label: string
  value: string
  onSearch: (text: string) => void
  className?: string
}) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sent = useRef(value)

  // Changed from elsewhere, such as "back" or "Clear search".
  useEffect(() => {
    if (value === sent.current || !input.current) return
    clearTimeout(timer.current)
    sent.current = input.current.value = value
  }, [value, input])

  useEffect(() => () => clearTimeout(timer.current), [])

  function search() {
    clearTimeout(timer.current)
    const text = input.current?.value.trim() ?? ""
    if (text === sent.current) return
    sent.current = text
    onSearch(text)
  }

  return (
    <div className={cn("relative flex items-center", className)}>
      <SearchNormalIcon className="pointer-events-none absolute left-2.75 size-4 text-muted-foreground" />
      <input
        ref={input}
        type="search"
        aria-label={label}
        placeholder={label}
        defaultValue={value}
        maxLength={100}
        autoComplete="off"
        spellCheck={false}
        onChange={() => {
          clearTimeout(timer.current)
          timer.current = setTimeout(search, PAUSE_MS)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") search()
        }}
        className={cn(control, "h-9 bg-popover pl-8.5")}
      />
    </div>
  )
}
