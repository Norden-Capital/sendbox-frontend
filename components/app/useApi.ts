"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import type { ApiError } from "@/lib/apiResult"
import type { ApiPath } from "@/lib/callApi"

import { api } from "./api"

const ASK_AGAIN_MS = 3_000
const MOST_TIMES = 5

type State<T> = { path?: ApiPath; data?: T; error?: ApiError }

/**
 * What the API answers at `path`, asked again whenever the path or `refresh`
 * changes and when somebody comes back to the page. The old answer stays until
 * the new one is there. Without a path nothing is asked.
 */
export function useApi<T>(
  path: ApiPath | null,
  {
    refresh,
    unfinished,
  }: {
    refresh?: unknown
    /** For an answer that is still changing: asks again after a moment, a few times. */
    unfinished?: (data: T) => boolean
  } = {}
) {
  const [state, setState] = useState<State<T>>({})
  const [round, setRound] = useState(0)
  const { data } = state

  useEffect(() => {
    if (!path) return
    const stop = new AbortController()
    void api.get<T>(path, stop.signal).then((result) => {
      if (stop.signal.aborted) return
      setState((old) => {
        if (result.ok) return { path, data: result.data }
        // A refresh that didn't work is no reason to take the page away.
        return old.path === path && old.data !== undefined
          ? old
          : { path, error: result.error }
      })
    })
    return () => stop.abort()
  }, [path, round, refresh])

  const times = useRef(0)
  useEffect(() => {
    if (data === undefined || !unfinished?.(data)) {
      times.current = 0
      return
    }
    if (times.current >= MOST_TIMES) return
    const timer = setTimeout(() => {
      times.current++
      setRound((n) => n + 1)
    }, ASK_AGAIN_MS)
    return () => clearTimeout(timer)
  }, [data, unfinished])

  const reload = useCallback(() => {
    setState((old) => (old.error ? {} : old))
    setRound((n) => n + 1)
  }, [])

  /** For a change that was just saved, without asking for everything again. */
  const change = useCallback((next: (data: T) => T) => {
    setState((old) =>
      old.data === undefined ? old : { ...old, data: next(old.data) }
    )
  }, [])

  return {
    data: path ? data : undefined,
    error: path ? state.error : undefined,
    /** The data belongs to another path: the new answer is on its way. */
    waiting: path !== null && state.path !== path,
    reload,
    change,
  }
}
