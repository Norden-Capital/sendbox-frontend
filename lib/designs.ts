import type { ApiResult } from "./apiResult"
import type { ApiPath } from "./callApi"
import { type Email, emailVersion, type Stripe } from "./email/model"

/** What people have saved, as the API gives it. Explained in notes/designs-api.md. */
export type Design = {
  id: string
  kind: "EMAIL" | "MODULE"
  name: string
  /** The folder it is in. Nothing at the top, and for a section */
  folderId?: string | null
  content: Email
  /** Counts the saves. Sent back with the next one, to notice somebody else's. */
  revision: number
  createdAt: string
  updatedAt: string
  updatedBy: { id: string; name: string } | null
}

/** A section that somebody has kept for later */
export type KeptSection = Omit<Design, "content"> & {
  content: { version: typeof emailVersion; content: Stripe }
}

/** Longer names are refused. */
export const longestName = 120

export const designsPath: ApiPath = "/api/designs"
export const designPath = (id: string): ApiPath => `/api/designs/${id}`
export const designCopyPath = (id: string): ApiPath => `${designPath(id)}/copy`

type Api = {
  post<T>(path: ApiPath, body: object): Promise<ApiResult<T>>
  put<T>(path: ApiPath, body: object): Promise<ApiResult<T>>
}

export type Work = { name: string; email: Email }

/** Where the work is saved. Nowhere yet, for something new. */
export type Saved = { id: string; revision: number }

export type DesignCalls = ReturnType<typeof designCalls>

/** The calls for saving emails, and sections. */
export const designCalls = (api: Api) => ({
  /**
   * The id is ours, so that the same can be sent again after a lost answer without
   * making a second one.
   */
  create: (id: string, { name, email }: Work, folderId?: string | null) =>
    api.post<Design>(designsPath, {
      id,
      kind: "EMAIL",
      name,
      moduleType: null,
      content: email,
      // If it is gone meanwhile, the email is made at the top.
      ...(folderId && { folderId }),
    }),

  save: ({ id, revision }: Saved, { name, email }: Work) =>
    api.put<Pick<Design, "revision" | "updatedAt">>(designPath(id), {
      name,
      content: email,
      revision,
    }),

  /** The id is ours for the same reason as above. */
  keep: (id: string, name: string, section: Stripe) =>
    api.post<KeptSection>(designsPath, {
      id,
      kind: "MODULE",
      name,
      moduleType: section.type,
      content: { version: emailVersion, content: section },
    }),

  keptPath: (page: number, size: number): ApiPath =>
    `${designsPath}?kind=MODULE&page=${page}&size=${size}`,
})

/** Whether two values say the same. The database has an order of its own for fields. */
export function same(one: unknown, other: unknown): boolean {
  if (one === other) return true
  if (typeof one !== "object" || typeof other !== "object" || !one || !other) {
    return false
  }
  if (Array.isArray(one) !== Array.isArray(other)) return false
  const [a, b] = [one, other] as Record<string, unknown>[]
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every((key) =>
    same(a[key], b[key])
  )
}
