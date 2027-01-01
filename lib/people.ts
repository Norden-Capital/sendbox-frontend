/** What the API tells about accounts, invitations and the log. Times are ISO, in UTC. */

export type Page<T> = { items: T[]; page: number; size: number; total: number }

export type User = {
  id: string
  email: string
  username: string
  firstName: string | null
  lastName: string | null
  role: "OWNER" | "MEMBER"
  status: "ACTIVE" | "OFF"
  createdAt: string
  lastSignInAt: string | null
}

type EmailStatus = "SENDING" | "SENT" | "FAILED"

export type ResetLink = {
  emailStatus: EmailStatus
  sentAt: string
  expiresAt: string
}

/** One user, with the reset link that is still open. */
export type UserDetails = User & { passwordReset: ResetLink | null }

export type Invitation = {
  id: string
  email: string
  expired: boolean
  emailStatus: EmailStatus
  createdAt: string
  sentAt: string
  expiresAt: string
}

export type LogLine = {
  id: number
  createdAt: string
  action: string
  actorId: string | null
  actorName: string | null
  targetId: string | null
  targetName: string | null
  details: string | null
  ip: string | null
}

export type Device = {
  id: string
  current: boolean
  ip: string | null
  userAgent: string | null
  signedInAt: string
  lastUsedAt: string
}

export type SignIn = {
  at: string
  success: boolean
  ip: string | null
  userAgent: string | null
}

export const fullName = (user: {
  firstName: string | null
  lastName: string | null
}) => [user.firstName, user.lastName].filter(Boolean).join(" ")

/** What to call them. Not everybody has added their name. */
export const nameOf = (user: User) => fullName(user) || user.username
