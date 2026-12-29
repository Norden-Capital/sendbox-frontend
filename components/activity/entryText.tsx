import {
  ActivityIcon,
  CloseCircleIcon,
  Crown1Icon,
  DocumentDownloadIcon,
  type IconProps,
  KeySquareIcon,
  LockIcon,
  Logout01Icon,
  MobileIcon,
  MonitorIcon,
  RefreshCircleIcon,
  SmsNotificationIcon,
  TickCircleIcon,
  UserAddIcon,
  UserEditIcon,
  UserMinusIcon,
  UserTickIcon,
} from "@/components/icons/iconsax"
import type { LogLine } from "@/lib/people"
import { count } from "@/lib/words"

type EntryText = {
  icon: React.ComponentType<IconProps>
  text: React.ReactNode
  small?: string
}

/** Who did it, to whom, and what the API adds. The names come in bold. */
type Write = (
  by: React.ReactNode,
  about: React.ReactNode,
  details: string | null,
  line: LogLine
) => EntryText

/** One entry of the log as a sentence, by the API's action. */
const texts: Record<string, Write> = {
  USER_INVITED: (by, about) =>
    by
      ? { icon: UserAddIcon, text: <>{by} invited {about}</> }
      : {
          icon: UserAddIcon,
          text: <>SENDBOX made a setup link for {about}</>,
          small: "For the first owner",
        },
  INVITATION_RESENT: (by, about) => ({
    icon: RefreshCircleIcon,
    text: <>{by} renewed the invitation for {about}</>,
  }),
  INVITATION_CANCELLED: (by, about) => ({
    icon: CloseCircleIcon,
    text: <>{by} cancelled the invitation for {about}</>,
  }),
  INVITATION_ACCEPTED: (by, about, details) => ({
    icon: TickCircleIcon,
    text: <>{about} joined SENDBOX</>,
    small: details ? `Invited as ${details}` : undefined,
  }),
  OWNER_CREATED: (by, about) => ({
    icon: Crown1Icon,
    text: <>The owner account {about} was created</>,
    small: "From the server's settings",
  }),
  DETAILS_CHANGED: (by, about, details, { actorId, targetId }) => ({
    icon: UserEditIcon,
    text:
      actorId === targetId ? (
        <>{by} changed their own details</>
      ) : (
        <>{by} changed the details of {about}</>
      ),
    small: details ? `Changed: ${details}` : undefined,
  }),
  USER_TURNED_OFF: (by, about) => ({
    icon: UserMinusIcon,
    text: <>{by} turned off {about}</>,
  }),
  USER_TURNED_ON: (by, about) => ({
    icon: UserTickIcon,
    text: <>{by} turned on {about}</>,
  }),
  USER_SIGNED_OUT: (by, about) => ({
    icon: Logout01Icon,
    text: <>{by} signed out {about} everywhere</>,
  }),
  USERS_EXPORTED: (by, about, details) => {
    const users = parseInt(details ?? "")
    return {
      icon: DocumentDownloadIcon,
      text: <>{by} exported the user list</>,
      small: Number.isNaN(users) ? undefined : count(users, "user"),
    }
  },
  PASSWORD_RESET_REQUESTED: (by, about) => ({
    icon: KeySquareIcon,
    text: <>Someone asked for a new password for {about}</>,
    small: "With “Forgot password?” on the sign-in page",
  }),
  PASSWORD_RESET_SENT: (by, about) => ({
    icon: KeySquareIcon,
    text: <>{by} started a password reset for {about}</>,
  }),
  PASSWORD_RESET: (by, about) => ({
    icon: LockIcon,
    text: <>{about} chose a new password</>,
    small: "With a reset link",
  }),
  PASSWORD_CHANGED: (by) => ({
    icon: LockIcon,
    text: <>{by} changed their password</>,
    small: "In My account",
  }),
  DEVICE_SIGNED_OUT: (by) => ({
    icon: MobileIcon,
    text: <>{by} signed out one of their devices</>,
  }),
  OTHER_DEVICES_SIGNED_OUT: (by) => ({
    icon: MonitorIcon,
    text: <>{by} signed out all their other devices</>,
  }),
  EMAIL_FAILED: (by, about, details) => ({
    icon: SmsNotificationIcon,
    text: (
      <>
        The {emails[details ?? ""] ?? "account"} email to {about} didn&apos;t go
        out
      </>
    ),
  }),
}

/** The kinds of email, as the API names them. */
const emails: Record<string, string> = {
  Invitation: "invitation",
  "Password reset": "password reset",
  "Password changed": "“password changed”",
}

/** For an action that is newer than this list. */
const unknown: Write = (by, about) => ({
  icon: ActivityIcon,
  text: (
    <>
      {by ?? "SENDBOX"} changed something{about && <> about {about}</>}
    </>
  ),
})

const bold = (name: string | null) =>
  name && (
    <b className="font-[550] wrap-anywhere text-ink in-[.big]:font-semibold">
      {name}
    </b>
  )

export function entryText(line: LogLine): EntryText {
  const write = texts[line.action] ?? unknown
  return write(bold(line.actorName), bold(line.targetName), line.details, line)
}
