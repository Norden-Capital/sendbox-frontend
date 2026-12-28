import "server-only"

import { connection } from "next/server"

/**
 * Server-side calls to the backend.
 *
 * The browser never talks to the backend directly: it only ever calls this app,
 * which forwards from the server. That keeps the backend address out of the
 * client bundle.
 */

/** How long to wait for the backend, its whole answer included. */
const TIMEOUT_MS = 5_000

/** Shape the backend returns on every error (a Spring ProblemDetail). */
export type ApiError = {
  title: string
  status: number
  detail: string
  instance?: string
  /** What to fix, by field name, when validation failed. */
  errors?: Record<string, string>
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError }

/**
 * Calls the backend. Never throws for a backend problem: check `ok`.
 * An empty answer gives `null`, so include it in `T` where one is possible.
 */
export async function apiFetch<T>(
  path: string,
  init: Omit<RequestInit, "cache" | "signal"> = {}
): Promise<ApiResult<T>> {
  // Wait for a real visitor, so that no answer (or missing BACKEND_URL) from
  // build time is ever frozen into a page. Keep it outside the try below: Next.js
  // uses it to stop prerendering.
  await connection()

  const backendUrl = process.env.BACKEND_URL?.replace(/\/+$/, "")
  if (!backendUrl) {
    return failure(500, "Configuration", "BACKEND_URL is not set.")
  }

  const headers = new Headers(init.headers)
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  let response: Response
  let text: string
  try {
    response = await fetch(`${backendUrl}${path}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    text = await response.text()
  } catch {
    // The cause names the backend's address, so it is not passed on.
    return failure(
      503,
      "Service Unavailable",
      "Could not reach the server. Please try again."
    )
  }

  const body = parseJson(text)

  if (!response.ok) {
    const problem = body as Partial<ApiError> | null | undefined
    return {
      ok: false,
      error: {
        title: problem?.title ?? "Error",
        status: response.status,
        detail:
          problem?.detail ?? "Something went wrong. Please try again.",
        instance: problem?.instance,
        errors: problem?.errors,
      },
    }
  }

  if (body === undefined) {
    return failure(
      502,
      "Bad Gateway",
      "The server gave an unexpected answer. Please try again."
    )
  }

  return { ok: true, data: body as T }
}

function failure(status: number, title: string, detail: string) {
  return { ok: false as const, error: { title, status, detail } }
}

/** `null` for an empty answer, `undefined` for one that is not JSON. */
function parseJson(text: string): unknown {
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}
