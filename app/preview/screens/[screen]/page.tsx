import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { CenteredShell } from "@/components/auth/centeredShell"
import { previewOnly } from "@/lib/previewOnly"

import { centeredScreens } from "../../screens"

// For review only: no need to open instantly.
export const instant = false

type Props = PageProps<"/preview/screens/[screen]">

export function generateStaticParams() {
  return Object.keys(centeredScreens).map((screen) => ({ screen }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  previewOnly()
  return { title: centeredScreens[(await params).screen]?.title }
}

export default async function PreviewScreenPage({ params }: Props) {
  previewOnly()
  const preview = centeredScreens[(await params).screen]
  if (!preview) notFound()
  return <CenteredShell>{preview.screen}</CenteredShell>
}
