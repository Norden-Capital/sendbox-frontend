import type { NextRequest } from "next/server"

import { type ApiError, failure } from "@/lib/apiResult"
import { backendFailure, visitorHeaders } from "@/lib/backend"
import { fetchBackend } from "@/lib/backendFetch"

/**
 * The only way from the browser to the backend. It passes on the calls listed
 * here and nothing else, so API docs and health checks stay out of reach.
 * `*` stands for one id.
 */
const CALLS = [
  "GET auth/csrf",
  "POST auth/sign-in",
  "POST auth/sign-out",
  "POST auth/invitation/check",
  "POST auth/invitation/accept",
  "POST auth/password/forgot",
  "POST auth/password/check",
  "POST auth/password/reset",
  "GET me",
  "PUT me",
  "PUT me/preferences",
  "POST me/password",
  "GET me/devices",
  "DELETE me/devices",
  "DELETE me/devices/*",
  "GET me/sign-ins",
  "GET users",
  "GET users/export",
  "GET users/*",
  "PUT users/*",
  "POST users/*/turn-off",
  "POST users/*/turn-on",
  "POST users/*/sign-out",
  "POST users/*/password-reset",
  "GET invitations",
  "POST invitations",
  "POST invitations/*/resend",
  "DELETE invitations/*",
  "GET activity",
  "GET designs",
  "POST designs",
  "GET designs/*",
  "PUT designs/*",
  "DELETE designs/*",
  "POST designs/*/copy",
  "GET places",
  "GET folders",
  "GET folders/previews",
  "POST folders",
  "PUT folders/*",
  "PUT folders/*/color",
  "PUT folders/*/tags",
  "POST items/move",
  "POST items/count",
  "POST items/delete",
  "GET deletions",
  "POST deletions/*/undo",
  "GET tags",
  "POST tags",
  "PUT tags/*",
  "DELETE tags/*",
  "POST pictures",
  "POST pictures/video",
  "POST test-emails",
].map((call) => new RegExp(`^${call.replaceAll("*", "[\\w-]+")}$`))

/** A password check on a busy server takes a while, and so does the picture of a video. */
const TIMEOUT_MS = 15_000

const KB = 1024

/** Far more than each call needs, or as much as the backend takes. */
function mostBytes(path: string) {
  // A picture of 4 MB, and what a form puts around it
  if (path === "pictures") return (4 * KB + 64) * KB
  // With a whole email in it
  if (path.startsWith("designs") || path === "test-emails") return KB * KB
  return 64 * KB
}

const PASSED_BACK = ["Content-Type", "Content-Disposition", "Retry-After"]

async function passOn(
  request: NextRequest,
  { params }: RouteContext<"/api/[...path]">
) {
  const { method } = request
  const path = (await params).path.join("/")
  if (!CALLS.some((call) => call.test(`${method} ${path}`))) {
    return problem(
      failure(404, "NOT_FOUND", "Not Found", "This address does not exist.")
    )
  }

  const headers = visitorHeaders(request.headers)
  for (const name of ["Accept", "Content-Type", "X-XSRF-TOKEN"]) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }

  const body = method === "GET" ? undefined : await readBody(request, mostBytes(path))
  if (body === null) {
    return problem(
      failure(413, "CONTENT_TOO_LARGE", "Content Too Large", "Too much data.")
    )
  }

  try {
    const answer = await fetchBackend(`/api/${path}${request.nextUrl.search}`, {
      method,
      headers,
      body: body?.length ? body : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const back = new Headers({ "Cache-Control": "no-store" })
    for (const name of PASSED_BACK) {
      const value = answer.headers.get(name)
      if (value) back.set(name, value)
    }
    for (const cookie of answer.headers.getSetCookie()) {
      back.append("Set-Cookie", cookie)
    }
    return new Response(answer.body, { status: answer.status, headers: back })
  } catch (cause) {
    return problem(backendFailure(cause))
  }
}

export { passOn as DELETE, passOn as GET, passOn as POST, passOn as PUT }

/** `null` when there is too much. Counts as it reads: a visitor can lie about the length. */
async function readBody(request: Request, most: number) {
  const chunks: Uint8Array[] = []
  const reader = request.body?.getReader()
  let size = 0
  while (reader) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > most) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks)
}

function problem({ error }: { error: ApiError }) {
  return Response.json(error, {
    status: error.status,
    headers: {
      "Content-Type": "application/problem+json",
      "Cache-Control": "no-store",
    },
  })
}
