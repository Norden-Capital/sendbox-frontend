import type { NextRequest } from "next/server"

import { fetchBackend } from "@/lib/backendFetch"

/** Comes along from the backend, which knows best how to show a file safely. */
const PASSED_BACK = [
  "Content-Type",
  "Content-Length",
  "Cache-Control",
  "Content-Disposition",
  "Content-Security-Policy",
  "X-Content-Type-Options",
]

/**
 * The pictures that people put into their emails. Open to everybody who has the
 * address, on phones too, as that is where emails are read. So nothing about the
 * visitor is passed on, and no cookies come back.
 */
export async function GET(
  _: NextRequest,
  { params }: RouteContext<"/files/[name]">
) {
  const { name } = await params
  if (!/^[\w-]+(\.[\w-]+)?$/.test(name)) return nothing(404)
  try {
    const answer = await fetchBackend(`/files/${name}`, {
      signal: AbortSignal.timeout(15_000),
    })
    if (!answer.ok) {
      await answer.body?.cancel()
      return nothing(answer.status === 404 ? 404 : 503)
    }
    const headers = new Headers()
    for (const name of PASSED_BACK) {
      const value = answer.headers.get(name)
      if (value) headers.set(name, value)
    }
    return new Response(answer.body, { headers })
  } catch {
    return nothing(503)
  }
}

const nothing = (status: number) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store" } })
