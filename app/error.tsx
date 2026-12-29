"use client"

import { ErrorPage } from "@/components/errors/errorPage"
import { somethingWentWrong } from "@/components/errors/errorPages"

export default function Error({ retry }: { retry: () => void }) {
  return (
    <>
      <title>{`${somethingWentWrong.title} | SENDBOX`}</title>
      <ErrorPage page={somethingWentWrong} onRetry={retry} />
    </>
  )
}
