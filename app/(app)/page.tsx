import type { Metadata } from "next"

import { appPages } from "@/components/app/appPages"
import { PageHeading } from "@/components/app/pageHeading"
import { SignedInPage } from "@/components/app/signedInPage"

const { name, path } = appPages.dashboard

export const metadata: Metadata = { title: name }

export default function Page({ searchParams }: PageProps<"/">) {
  return (
    <SignedInPage path={path} searchParams={searchParams}>
      <PageHeading>{name}</PageHeading>
    </SignedInPage>
  )
}
