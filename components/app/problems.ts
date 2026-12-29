import type { ApiError } from "@/lib/apiResult"

import { appCopy } from "./appCopy"
import type { FormAnswer } from "./form"

/** Any problem in our words, by the API's code. */
export function problemText({ code, retryAfter }: ApiError) {
  const text = appCopy.problems[code] ?? appCopy.otherProblem
  return typeof text === "function" ? text(retryAfter) : text
}

/** What a form shows after a call that didn't work. Its fields have the API's names. */
export function formProblem(error: ApiError): FormAnswer {
  const errors = Object.fromEntries(
    Object.entries(error.errors ?? {}).filter(
      ([field, code]) => appCopy.fields[field]?.[code]
    )
  )
  return Object.keys(errors).length
    ? { errors }
    : { problem: problemText(error) }
}
