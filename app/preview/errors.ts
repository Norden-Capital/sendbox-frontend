import * as pages from "@/components/errors/errorPages"

/** Every error page, by the last part of its address under /preview/errors. */
export const previewErrors: Record<string, pages.ErrorPageContent> = {
  "404": pages.pageNotFound,
  "500": pages.somethingWentWrong,
  "503": pages.unavailable,
  "504": pages.tookTooLong,
  maintenance: pages.maintenance,
  offline: pages.offline,
  "401": pages.sessionEnded,
  "403": pages.noAccess,
  "410": pages.linkGone,
  "413": pages.fileTooLarge,
  "429": pages.tooManyAttempts,
}
