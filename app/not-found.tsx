import type { Metadata } from "next"

import { ErrorPage } from "@/components/errors/errorPage"
import { pageNotFound } from "@/components/errors/errorPages"

export const metadata: Metadata = { title: pageNotFound.title }

export default function NotFound() {
  return <ErrorPage page={pageNotFound} />
}
