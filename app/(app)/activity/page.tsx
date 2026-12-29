import type { Metadata } from "next"

import { activityCopy } from "@/components/activity/activityCopy"
import { ActivityPage } from "@/components/activity/activityPage"
import { SignedInPage } from "@/components/app/signedInPage"

export const metadata: Metadata = { title: activityCopy.title }

export default function Page({ searchParams }: PageProps<"/activity">) {
  return (
    <SignedInPage path="/activity" searchParams={searchParams}>
      <ActivityPage />
    </SignedInPage>
  )
}
