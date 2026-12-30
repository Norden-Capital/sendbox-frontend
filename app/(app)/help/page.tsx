import type { Metadata } from "next"

import { appPages } from "@/components/app/appPages"
import { PageHeading } from "@/components/app/pageHeading"
import { SignedInPage } from "@/components/app/signedInPage"

const { name, path } = appPages.help

export const metadata: Metadata = { title: name }

export default function Page({ searchParams }: PageProps<"/help">) {
  return (
    <SignedInPage path={path} searchParams={searchParams}>
      <PageHeading>{name}</PageHeading>
    </SignedInPage>
  )
}
