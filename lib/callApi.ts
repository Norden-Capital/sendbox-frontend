import { type ApiResult, failure, readResult } from "./apiResult"
import { saveFile } from "./saveFile"

/**
 * Calls the API from the browser, through app/api. Nothing here ever throws:
 * check `ok`. An empty answer gives `null`.
 */

export type ApiPath = `/api/${string}`
/** Files go in a form, everything else as JSON. */
type Body = object | FormData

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

    saveFile(await response.blob(), fileName)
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
  const isForm = body instanceof FormData
  const headers = new Headers({ "X-XSRF-TOKEN": readToken() })
  // The browser names the type of a form itself, with the line between its parts.
  if (!isForm) headers.set("Content-Type", "application/json")
  return readResult<T>(
    await fetch(path, {
      method,
      cache: "no-store",
      headers,
      body: isForm ? body : body && JSON.stringify(body),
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
