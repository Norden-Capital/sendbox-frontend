import "server-only"

import { connection } from "next/server"

import { type ApiResult, readResult } from "./apiResult"
import { backendFailure } from "./backend"
import { fetchBackend } from "./backendFetch"

/**
 * Server-side calls to the backend.
 *
 * The browser never talks to the backend directly: it only ever calls this app,
 * which forwards from the server (app/api). That keeps the backend address out
 * of the client bundle. In the browser, use lib/callApi.ts.
 */

/** How long to wait for the backend, its whole answer included. */
const TIMEOUT_MS = 5_000

/**
 * Calls the backend. Never throws for a backend problem: check `ok`.
 * An empty answer gives `null`, so include it in `T` where one is possible.
 */
export async function apiFetch<T>(
  path: string,
  init: { method?: string; headers?: HeadersInit; body?: string } = {}
): Promise<ApiResult<T>> {
  // Wait for a real visitor, so that no answer (or missing BACKEND_URL) from
  // build time is ever frozen into a page. Keep it outside the try below: Next.js
  // uses it to stop prerendering.
  await connection()

  const headers = new Headers(init.headers)
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  try {
    const response = await fetchBackend(path, {
      ...init,
      headers,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return await readResult<T>(response)
  } catch (cause) {
    return backendFailure(cause)
  }
}
