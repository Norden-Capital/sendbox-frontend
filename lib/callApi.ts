import { type ApiResult, failure, readResult } from "./apiResult"

/**
 * Calls the API from the browser, through app/api. Nothing here ever throws:
 * check `ok`. An empty answer gives `null`.
 */

export type ApiPath = `/api/${string}`
type Body = Record<string, string | null>

export function getApi<T>(path: ApiPath, signal?: AbortSignal) {
  return connected<T>(async () =>
    readResult<T>(await fetch(path, { cache: "no-store", signal }))
  )
}

export function postApi<T = null>(path: ApiPath, body?: Body) {
  return change<T>("POST", path, body)
}

export function putApi<T = null>(path: ApiPath, body: Body) {
  return change<T>("PUT", path, body)
}

export function deleteApi<T = null>(path: ApiPath) {
  return change<T>("DELETE", path)
}

/** Puts the answer in the visitor's downloads. */
export function downloadApi(path: ApiPath, fileName: string) {
  return connected<null>(async () => {
    const response = await fetch(path, { cache: "no-store" })
    if (!response.ok) return readResult<null>(response)

    const link = document.createElement("a")
    link.href = URL.createObjectURL(await response.blob())
    link.download = fileName
    link.click()
    // Not at once: the browser may still be reading it.
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
    return { ok: true, data: null }
  })
}

function change<T>(method: string, path: ApiPath, body?: Body) {
  return connected<T>(async () => {
    const result = await send<T>(method, path, body)
    // The token was missing or replaced, for example by signing in elsewhere.
    if (!result.ok && result.error.code === "CSRF_INVALID") {
      return send<T>(method, path, body, true)
    }
    return result
  })
}

async function connected<T>(
  call: () => Promise<ApiResult<T>>
): Promise<ApiResult<T>> {
  try {
    return await call()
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
  method: string,
  path: ApiPath,
  body: Body | undefined,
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
      method,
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
