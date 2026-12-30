import "server-only"

import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import { apiFetch } from "./api"
import { type ApiResult, failure } from "./apiResult"
import { visitorHeaders } from "./backend"

export type Preferences = {
  theme: "SYSTEM" | "LIGHT" | "DARK"
  dateFormat: "YYYY-MM-DD" | "DD/MM/YYYY" | "MM/DD/YYYY"
  timeZone: string | null
}

export type Theme = Preferences["theme"]

export type Me = {
  id: string
  email: string
  username: string
  firstName: string | null
  lastName: string | null
  role: "OWNER" | "MEMBER"
  preferences: Preferences
  createdAt: string
}

/** Who is signed in, asked once per request. The error is UNAUTHORIZED for nobody. */
export const getMe = cache(async (): Promise<ApiResult<Me>> => {
  if (!(await cookies()).has("SESSION")) {
    return failure(401, "UNAUTHORIZED", "Unauthorized", "Please sign in first.")
  }
  return apiFetch<Me>("/api/me", { headers: visitorHeaders(await headers()) })
})

/**
 * Call first in every page behind the sign-in, with that page's own address:
 * whoever isn't signed in goes to /login and comes back afterwards. Any other
 * problem, such as an unreachable backend, is for the page to show.
 */
export async function requireMe(here: string) {
  const me = await getMe()
  if (!me.ok && me.error.status === 401) {
    redirect(here === "/" ? "/login" : `/login?next=${encodeURIComponent(here)}`)
  }
  return me
}
