"use client"

import { ErrorPage } from "@/components/errors/errorPage"
import { somethingWentWrong } from "@/components/errors/errorPages"
import { scrollbarStyles } from "@/lib/scrollbar"

import "./globals.css"

/** Replaces the whole page when the root layout itself fails. */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <style>{scrollbarStyles}</style>
        <title>{`${somethingWentWrong.title} | SENDBOX`}</title>
        <ErrorPage page={somethingWentWrong} onRetry={retry} />
      </body>
    </html>
  )
}
