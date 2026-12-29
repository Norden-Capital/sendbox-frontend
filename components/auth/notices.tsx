import Link from "next/link"

import { entryButton } from "@/components/entry/entryStyles"
import { Link2Icon } from "@/components/icons/iconsax"
import { forgotPasswordOpen } from "@/lib/settings"

import { authCopy } from "./authCopy"
import { AuthLinks, AuthScreen, BackToSignIn } from "./authScreen"

export function LinkExpired() {
  const copy = authCopy.linkExpired
  return (
    <AuthScreen
      icon={Link2Icon}
      title={copy.title}
      lead={forgotPasswordOpen ? copy.lead : copy.leadClosed}
    >
      {forgotPasswordOpen && (
        <Link href="/forgot-password" className={entryButton()}>
          {copy.button}
        </Link>
      )}
      <AuthLinks>
        <BackToSignIn />
      </AuthLinks>
    </AuthScreen>
  )
}

export function InvitationExpired() {
  const copy = authCopy.invitationExpired
  return (
    <AuthScreen icon={Link2Icon} title={copy.title} lead={copy.lead}>
      <AuthLinks>
        <BackToSignIn />
      </AuthLinks>
    </AuthScreen>
  )
}

/** Usually gone before it can be seen. */
export function CheckingLink() {
  return (
    <p
      role="status"
      className="animate-in fill-mode-backwards py-9 text-center text-muted-foreground delay-300 fade-in"
    >
      {authCopy.linkCheck.busy}
    </p>
  )
}

/** The link may be fine, but we couldn't ask. */
export function CheckFailed({
  text,
  onRetry,
}: {
  text: string
  onRetry?: () => void
}) {
  const copy = authCopy.linkCheck
  return (
    <AuthScreen icon={Link2Icon} title={copy.title} lead={text}>
      <button type="button" onClick={onRetry} className={entryButton()}>
        {copy.button}
      </button>
      <AuthLinks>
        <BackToSignIn />
      </AuthLinks>
    </AuthScreen>
  )
}
