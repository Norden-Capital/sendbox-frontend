"use client"

import Link from "next/link"

/** Previous page, or home when there is none. */
export function BackLink(props: { className: string; children: string }) {
  return (
    <Link
      href="/"
      onClick={(event) => {
        if (history.length < 2) return
        event.preventDefault()
        history.back()
      }}
      {...props}
    />
  )
}
