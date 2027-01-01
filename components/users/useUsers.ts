"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { api } from "@/components/app/api"
import type { ApiError, ApiResult } from "@/lib/apiResult"
import type { Page, User } from "@/lib/people"

/** So many people more each time */
const STEP = 25
/** The API gives no more at once. */
const MOST = 100

type State = {
  filter?: string
  users?: User[]
  total: number
  /** How many were asked for */
  asked: number
  error?: ApiError
}

/**
 * The people for a filter, such as "status=OFF", the first 25 and then more. Asked
 * again when somebody comes back to the page. The old ones stay until the new ones
 * are there. Without a filter nobody is asked for.
 */
export function useUsers(filter: string | null) {
  const [state, setState] = useState<State>({ total: 0, asked: 0 })
  const [wanted, setWanted] = useState({ filter, count: STEP })
  const [round, setRound] = useState(0)
  const count = wanted.filter === filter ? wanted.count : STEP
  /** What was saved while an answer was on its way, which may not have it yet */
  const saved = useRef(new Map<string, Partial<User>>())

  useEffect(() => {
    if (filter === null) return
    const stop = new AbortController()
    const { current: changes } = saved
    changes.clear()
    void ask(filter, count, stop.signal).then((result) => {
      if (stop.signal.aborted) return
      setState((old) => {
        if (!result.ok) {
          const users = old.filter === filter ? old.users : undefined
          return { ...old, filter, users, error: result.error }
        }
        const { items, total } = result.data
        const users = items.map((user) => ({ ...user, ...changes.get(user.id) }))
        return { filter, users, total, asked: count }
      })
    })
    return () => stop.abort()
  }, [filter, count, round])

  const reload = useCallback(() => {
    setState((old) => ({ ...old, error: undefined }))
    setRound((n) => n + 1)
  }, [])

  /** Only this person changes, the others stay where they are. */
  const change = useCallback((id: string, now: Partial<User>) => {
    saved.current.set(id, { ...saved.current.get(id), ...now })
    setState((old) => ({
      ...old,
      users: old.users?.map((user) => (user.id === id ? { ...user, ...now } : user)),
    }))
  }, [])

  const { users, total, asked, error } = state
  const current = state.filter === filter
  return {
    users: filter === null ? undefined : users,
    /** Also while the people of the filter before are still shown */
    current,
    error: current ? error : undefined,
    hasMore: asked < total,
    more() {
      if (current && !error && asked === count && asked < total) {
        setWanted({ filter, count: count + STEP })
      }
    },
    reload,
    change,
  }
}

async function ask(
  filter: string,
  count: number,
  signal: AbortSignal
): Promise<ApiResult<{ items: User[]; total: number }>> {
  const size = Math.min(count, MOST)
  const answers = await Promise.all(
    Array.from({ length: Math.ceil(count / size) }, (_, page) =>
      api.get<Page<User>>(`/api/users?${filter}&page=${page}&size=${size}`, signal)
    )
  )
  const people = new Map<string, User>()
  let total = 0
  for (const answer of answers) {
    if (!answer.ok) return answer
    total = answer.data.total
    answer.data.items.forEach((user) => people.set(user.id, user))
  }
  return { ok: true, data: { items: [...people.values()], total } }
}
