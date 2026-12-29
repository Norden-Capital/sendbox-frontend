import { usernameRule } from "@/components/auth/accountRules"

/** The API's field code for what is wrong with a username, if anything is. */
export function checkUsername(username: string): Record<string, string> {
  const { min, max, allowed } = usernameRule
  if (!username) return { username: "REQUIRED" }
  if (!allowed.test(username)) return { username: "INVALID" }
  if (username.length < min) return { username: "TOO_SHORT" }
  if (username.length > max) return { username: "TOO_LONG" }
  return {}
}
