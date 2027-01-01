import type { Metadata } from "next"

import { adminPages } from "@/components/admin/adminPages"
import { OwnerOnly } from "@/components/app/ownerOnly"
import { PageHeading } from "@/components/app/pageHeading"
import { SignedInPage } from "@/components/app/signedInPage"

const { name, path } = adminPages.log

export const metadata: Metadata = { title: name }

export default function Page({ searchParams }: PageProps<"/admin/log">) {
  return (
    <SignedInPage path={path} searchParams={searchParams}>
      <OwnerOnly>
        <PageHeading>{name}</PageHeading>
      </OwnerOnly>
    </SignedInPage>
  )
}
