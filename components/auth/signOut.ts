import { postApi } from "@/lib/callApi"

/** @returns why it didn't work. Whoever was signed out already is fine too. */
export async function signOut() {
  const result = await postApi("/api/auth/sign-out")
  return result.ok || result.error.status === 401 ? undefined : result.error
}
