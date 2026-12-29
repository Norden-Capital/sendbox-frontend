"use client"

import { useRouter } from "next/navigation"

import { useCarryOver } from "./carryOver"
import { signOut } from "./signOut"

/** To the sign-in page with the email filled in and something to say there. */
export function useGoToSignIn() {
  const router = useRouter()
  const { setEmail, setNotice } = useCarryOver()

  return async (email: string, notice: string) => {
    // Somebody else may still be signed in here, and would skip that page.
    await signOut()
    setEmail(email)
    setNotice(notice)
    router.replace("/login")
  }
}
