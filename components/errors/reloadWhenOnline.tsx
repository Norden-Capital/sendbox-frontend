"use client"

import { useEffect } from "react"

/** For the offline page: loads the real page once the connection returns. */
export function ReloadWhenOnline() {
  useEffect(() => {
    const reload = () => location.reload()
    addEventListener("online", reload)
    return () => removeEventListener("online", reload)
  }, [])
  return null
}
