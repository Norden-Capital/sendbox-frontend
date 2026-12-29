"use client"

import Link from "next/link"

import { signOut } from "@/components/auth/signOut"

/** Signs out first: the sign-in page sends whoever is signed in back to home. */
export function SwitchAccountLink(props: {
  className: string
  children: string
}) {
  return (
    <Link
      href="/login"
      prefetch={false}
      onClick={(event) => {
        event.preventDefault()
        void signOut().then(() => location.replace("/login"))
      }}
      {...props}
    />
  )
}
