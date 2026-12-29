import type { ApiResult } from "@/lib/apiResult"
import {
  deleteApi,
  downloadApi,
  getApi,
  postApi,
  putApi,
} from "@/lib/callApi"

import { tellSessionEnded } from "./sessionEnded"

/** The calls of the signed-in pages. Whoever was signed out meanwhile is told so. */
export const api = {
  get: watched(getApi) as typeof getApi,
  post: watched(postApi) as typeof postApi,
  put: watched(putApi) as typeof putApi,
  delete: watched(deleteApi) as typeof deleteApi,
  download: watched(downloadApi),
}

function watched<A extends unknown[], T>(
  call: (...args: A) => Promise<ApiResult<T>>
) {
  return async (...args: A) => {
    const result = await call(...args)
    if (!result.ok && result.error.code === "UNAUTHORIZED") tellSessionEnded()
    return result
  }
}
