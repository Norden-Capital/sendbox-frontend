import "server-only"

import { failure } from "./apiResult"
import { SettingsError } from "./backendFetch"

/** What the backend needs to know about the visitor, and what a failed call gives. */

/**
 * The headers to pass on from a visitor's request. Everything not named here
 * stays behind, so nobody can send their own X-Client-IP or X-Proxy-Secret.
 */
export function visitorHeaders(incoming: Headers) {
  const headers = new Headers()
  for (const name of ["Cookie", "User-Agent"]) {
    const value = incoming.get(name)
    if (value) headers.set(name, value)
  }

  const secret = process.env.PROXY_SECRET?.trim()
  const address = visitorAddress(incoming)
  if (address && secret) {
    headers.set("X-Client-IP", address)
    headers.set("X-Proxy-Secret", secret)
  } else if (address) {
    // Without it the backend takes all visitors for one, and soon refuses them.
    console.error("PROXY_SECRET is not set.")
  }
  return headers
}

/**
 * Only Vercel's own header counts: Vercel overwrites whatever a visitor sends in
 * it. Anywhere else, nobody guards that header, so there is no address.
 */
function visitorAddress(incoming: Headers) {
  if (!process.env.VERCEL) return undefined
  return incoming.get("x-vercel-forwarded-for")?.split(",")[0].trim()
}

/** For a call that threw. Says why in the server's log only. */
export function backendFailure(cause: unknown) {
  if (cause instanceof DOMException && cause.name === "TimeoutError") {
    return failure(
      504,
      "TIMED_OUT",
      "Gateway Timeout",
      "The server took too long to answer. Please try again."
    )
  }
  console.error(`The backend can't be reached: ${reason(cause)}`)
  return failure(
    503,
    "UNREACHABLE",
    "Service Unavailable",
    "Could not reach the server. Please try again."
  )
}

/** Only a code, such as ECONNREFUSED: the full message names the backend's address. */
function reason(cause: unknown) {
  if (cause instanceof SettingsError) return cause.message
  const { code, name } = ((cause as Error).cause ?? cause) as {
    code?: string
    name?: string
  }
  return code ?? name
}
