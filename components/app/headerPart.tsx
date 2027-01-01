"use client"

import { usePathname } from "next/navigation"

import { EmailsHeader } from "@/components/emails/emailsHeader"
import { UsersHeader } from "@/components/users/usersHeader"

import { appPages } from "./appPages"

/** What a section shows in the header, between the logo and the account. */
const parts = [
  { path: appPages.emails.path, Part: EmailsHeader },
  { path: appPages.admin.path, Part: UsersHeader },
]

export function HeaderPart() {
  const here = usePathname()
  const found = parts.find(
    ({ path }) => here === path || here.startsWith(`${path}/`)
  )
  return found && <found.Part here={here} />
}
