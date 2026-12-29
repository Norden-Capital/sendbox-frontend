import { type ApiResult, failure, readResult } from "./apiResult"

/**
 * Sends a change to the API from the browser, through app/api. Never throws:
 * check `ok`. An empty answer gives `null`.
 */
export async function postApi<T = null>(
  path: `/api/${string}`,
  body?: Record<string, string>
): Promise<ApiResult<T>> {
  try {
    const result = await send<T>(path, body)
    // The token was missing or replaced, for example by signing in elsewhere.
    if (!result.ok && result.error.code === "CSRF_INVALID") {
      return await send<T>(path, body, true)
    }
    return result
  } catch {
    return failure(
      0,
      "NO_CONNECTION",
      "No connection",
      "Could not reach the site. Check your connection and try again."
    )
  }
}

async function send<T>(
  path: string,
  body: Record<string, string> | undefined,
  newToken = false
): Promise<ApiResult<T>> {
  if (newToken || !readToken()) {
    const token = await readResult<null>(
      await fetch("/api/auth/csrf", { cache: "no-store" })
    )
    if (!token.ok) return token
  }
  return readResult<T>(
    await fetch(path, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "X-XSRF-TOKEN": readToken(),
      },
      body: body && JSON.stringify(body),
    })
  )
}

/** Proves to the API that this request comes from our own pages. */
function readToken() {
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith("XSRF-TOKEN="))
  return cookie?.slice("XSRF-TOKEN=".length) ?? ""
}
