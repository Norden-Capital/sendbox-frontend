import type { Metadata } from "next"

import { adminPages } from "@/components/admin/adminPages"
import { OwnerOnly } from "@/components/app/ownerOnly"
import { SignedInPage } from "@/components/app/signedInPage"
import { UsersPage } from "@/components/users/usersPage"

const { name, path } = adminPages.users

export const metadata: Metadata = { title: name }

export default function Page({ searchParams }: PageProps<"/admin">) {
  return (
    <SignedInPage path={path} searchParams={searchParams}>
      <OwnerOnly>
        <UsersPage />
      </OwnerOnly>
    </SignedInPage>
  )
}
