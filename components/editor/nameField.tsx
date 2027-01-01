"use client"

import { useState } from "react"

import { longestName } from "@/lib/designs"
import { cn } from "@/lib/utils"

import { editorCopy as copy } from "./editorCopy"

/** An empty name isn't one: then the last one stays. */
export function NameField({
  name,
  onChange,
  className = "-ml-1.75 max-w-55 rounded-[7px] px-1.75 text-[14.5px]/4.75",
}: {
  name: string
  onChange: (name: string) => void
  /** Its place and its size */
  className?: string
}) {
  const [typed, setTyped] = useState<string>()
  return (
    <input
      aria-label={copy.name}
      value={typed ?? name}
      maxLength={longestName}
      autoComplete="off"
      spellCheck={false}
      onChange={(event) => {
        setTyped(event.target.value)
        const next = event.target.value.trim()
        if (next) onChange(next)
      }}
      onBlur={() => setTyped(undefined)}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur()
      }}
      className={cn(
        "block min-w-15 truncate bg-transparent text-ink [field-sizing:content] outline-ring hover:bg-hover focus-visible:outline-2",
        className
      )}
    />
  )
}
