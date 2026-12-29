import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ErrorPage } from "@/components/errors/errorPage"
import { ReloadWhenOnline } from "@/components/errors/reloadWhenOnline"
import { previewOnly } from "@/lib/previewOnly"

import { previewErrors } from "../../errors"

// For review only: no need to open instantly.
export const instant = false

type Props = PageProps<"/preview/errors/[page]">

export function generateStaticParams() {
  return Object.keys(previewErrors).map((page) => ({ page }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  previewOnly()
  return { title: previewErrors[(await params).page]?.title }
}

export default async function PreviewErrorPage({ params }: Props) {
  previewOnly()
  const { page } = await params
  const content = previewErrors[page]
  if (!content) notFound()
  return (
    <>
      <ErrorPage page={content} />
      {page === "offline" && <ReloadWhenOnline />}
    </>
  )
}
