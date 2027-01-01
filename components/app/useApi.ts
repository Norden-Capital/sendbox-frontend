"use client"

import { useCallback, useEffect, useState } from "react"

import type { ApiError } from "@/lib/apiResult"
import type { ApiPath } from "@/lib/callApi"

import { api } from "./api"

const ASK_AGAIN_MS = 3_000

type State<T> = {
  path?: ApiPath
  data?: T
  error?: ApiError
  /** How many answers came, useful or not */
  answers?: number
}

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
    /** For an answer that is still changing: asks again after a moment, until it isn't. */
    unfinished?: (data: T) => boolean
  } = {}
) {
  const [state, setState] = useState<State<T>>({})
  const [round, setRound] = useState(0)
  const { data, answers } = state

  useEffect(() => {
    if (!path) return
    const stop = new AbortController()
    void api.get<T>(path, stop.signal).then((result) => {
      if (stop.signal.aborted) return
      setState((old) => {
        const answers = (old.answers ?? 0) + 1
        if (result.ok) return { path, data: result.data, answers }
        // A refresh that didn't work is no reason to take the page away. Only what
        // isn't there any more can't stay.
        const isGone = result.error.status === 404
        if (old.path !== path || old.data === undefined || isGone) {
          return { path, error: result.error, answers }
        }
        // Signed out: asking again would never help.
        return result.error.code === "UNAUTHORIZED" ? old : { ...old, answers }
      })
    })
    return () => stop.abort()
  }, [path, round, refresh])

  // Also after an answer that was no use, so that a short break ends nothing.
  const asksAgain = path !== null && data !== undefined && !!unfinished?.(data)
  useEffect(() => {
    if (!asksAgain) return
    const timer = setTimeout(() => setRound((n) => n + 1), ASK_AGAIN_MS)
    return () => clearTimeout(timer)
  }, [asksAgain, answers])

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
