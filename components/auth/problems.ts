import type { ApiError } from "@/lib/apiResult"

import { authCopy } from "./authCopy"
import type { AuthFormState, FieldErrors } from "./authForm"

const { email, acceptInvite, newPassword, problems, signIn } = authCopy

/** Our words for the API's field codes, by the name of the field in our forms. */
const fieldTexts: Record<string, Record<string, string>> = {
  identifier: {
    REQUIRED: signIn.identifierMissing,
    INVALID: signIn.identifierWrong,
    TOO_LONG: signIn.identifierWrong,
  },
  email: {
    REQUIRED: email.missing,
    INVALID: email.incomplete,
    TOO_LONG: email.incomplete,
  },
  username: {
    REQUIRED: acceptInvite.usernameMissing,
    INVALID: acceptInvite.usernameCharacters,
    TOO_SHORT: acceptInvite.usernameShort,
    TOO_LONG: acceptInvite.usernameLong,
    TAKEN: acceptInvite.usernameTaken,
  },
  "new-password": {
    REQUIRED: newPassword.short,
    TOO_SHORT: newPassword.short,
    TOO_LONG: newPassword.long,
    SAME_AS_ACCOUNT: newPassword.sameAsAccount,
  },
}

/** Any problem that isn't about one field, in our words. */
export function problemText(error: ApiError, noConnection: string) {
  switch (error.code) {
    case "NO_CONNECTION":
      return noConnection
    case "TOO_MANY_ATTEMPTS":
      return problems.tooManyAttempts(error.retryAfter)
    case "TOO_SOON":
      return problems.tooSoon(error.retryAfter)
    case "BUSY":
      return problems.busy
    case "UNREACHABLE":
    case "TIMED_OUT":
      return problems.notResponding
    default:
      return problems.other
  }
}

/** What a form shows after a problem. `names` maps the API's fields to ours where they differ. */
export function problemState(
  error: ApiError,
  noConnection: string,
  names: Record<string, string> = {}
): AuthFormState {
  const errors: FieldErrors = {}
  for (const [apiName, code] of Object.entries(error.errors ?? {})) {
    const name = names[apiName] ?? apiName
    const text = fieldTexts[name]?.[code]
    if (text) errors[name] = text
  }
  return Object.keys(errors).length
    ? { errors }
    : { alert: { text: problemText(error, noConnection), tone: "error" } }
}
