/** What an API call gives, the same on the server and in the browser. */

export type ApiError = {
  /**
   * What went wrong, from the API's own list, such as "SIGN_IN_FAILED". Ours:
   * NO_CONNECTION, UNREACHABLE, TIMED_OUT and BAD_ANSWER.
   */
  code: string
  title: string
  status: number
  detail: string
  instance?: string
  /** What to fix, as a code by field name, when validation failed. */
  errors?: Record<string, string>
  /** Seconds to wait before trying again. */
  retryAfter?: number
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError }

export function failure(
  status: number,
  code: string,
  title: string,
  detail: string
): { ok: false; error: ApiError } {
  return { ok: false, error: { code, title, status, detail } }
}

/** An empty answer gives `null`. Throws only if the answer breaks off. */
export async function readResult<T>(response: Response): Promise<ApiResult<T>> {
  const body = parseJson(await response.text())

  if (!response.ok) {
    const problem = body as Partial<ApiError> | null | undefined
    return {
      ok: false,
      error: {
        code: problem?.code ?? "UNKNOWN",
        title: problem?.title ?? "Error",
        status: response.status,
        detail: problem?.detail ?? "Something went wrong. Please try again.",
        instance: problem?.instance,
        errors: problem?.errors,
        retryAfter: Number(response.headers.get("Retry-After")) || undefined,
      },
    }
  }

  if (body === undefined) {
    return failure(
      502,
      "BAD_ANSWER",
      "Bad Gateway",
      "The server gave an unexpected answer. Please try again."
    )
  }

  return { ok: true, data: body as T }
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
