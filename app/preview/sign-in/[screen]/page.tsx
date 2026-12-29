import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { SplitShell } from "@/components/auth/splitShell"
import { previewOnly } from "@/lib/previewOnly"

import { signInScreens } from "../../screens"

// Apart from the other screens, so that those never load the wall.
// For review only: no need to open instantly.
export const instant = false

type Props = PageProps<"/preview/sign-in/[screen]">

export function generateStaticParams() {
  return Object.keys(signInScreens).map((screen) => ({ screen }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  previewOnly()
  return { title: signInScreens[(await params).screen]?.title }
}

export default async function PreviewScreenPage({ params }: Props) {
  previewOnly()
  const preview = signInScreens[(await params).screen]
  if (!preview) notFound()
  return <SplitShell>{preview.screen}</SplitShell>
}
