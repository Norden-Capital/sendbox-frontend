import type { Metadata } from "next"

import { appPages } from "@/components/app/appPages"
import { OwnerOnly } from "@/components/app/ownerOnly"
import { PageHeading } from "@/components/app/pageHeading"
import { SignedInPage } from "@/components/app/signedInPage"

const { name, path } = appPages.admin

export const metadata: Metadata = { title: name }

export default function Page({ searchParams }: PageProps<"/admin">) {
  return (
    <SignedInPage path={path} searchParams={searchParams}>
      <OwnerOnly>
        <PageHeading>{name}</PageHeading>
      </OwnerOnly>
    </SignedInPage>
  )
}
