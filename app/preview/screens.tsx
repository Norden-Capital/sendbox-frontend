import { AcceptInviteForm } from "@/components/auth/acceptInviteForm"
import { authCopy } from "@/components/auth/authCopy"
import { ChoosePasswordForm } from "@/components/auth/choosePasswordForm"
import {
  CheckInbox,
  ForgotPasswordForm,
} from "@/components/auth/forgotPasswordForm"
import { LoginForm } from "@/components/auth/loginForm"
import {
  CheckFailed,
  CheckingLink,
  InvitationExpired,
  LinkExpired,
} from "@/components/auth/notices"
import { SignedIn } from "@/components/home/signedIn"

const email = authCopy.email.placeholder
const password = "sample-text-only"
const signInValues = { identifier: email, password }
const signIn = authCopy.signIn
const choose = authCopy.choosePassword
const newPassword = authCopy.newPassword
const problems = authCopy.problems
const invite = authCopy.acceptInvite
const inviteValues = { username: "jane.doe", password, repeat: password }

export type PreviewScreen = {
  label: string
  title: string
  screen: React.ReactNode
}

/** States that take some doing to reach on the real pages. Sample data only. */
export const signInScreens: Record<string, PreviewScreen> = {
  "wrong-password": {
    label: "Wrong details",
    title: signIn.title,
    screen: (
      <LoginForm
        values={signInValues}
        initial={{
          alert: {
            text: signIn.wrong,
            tone: "error",
            fields: ["identifier", "password"],
          },
        }}
      />
    ),
  },
  "wrong-again": {
    label: "Wrong details, third time",
    title: signIn.title,
    screen: (
      <LoginForm
        values={signInValues}
        initial={{
          alert: {
            text: `${signIn.wrong}\n${signIn.pauseHint}`,
            tone: "error",
            fields: ["identifier", "password"],
          },
        }}
      />
    ),
  },
  "sign-in-failed": {
    label: "Connection problem",
    title: signIn.title,
    screen: (
      <LoginForm
        values={signInValues}
        initial={{ alert: { text: signIn.noConnection, tone: "error" } }}
      />
    ),
  },
  "sign-in-paused": {
    label: "Too many attempts",
    title: signIn.title,
    screen: (
      <LoginForm
        values={signInValues}
        initial={{
          alert: { text: problems.tooManyAttempts(720), tone: "error" },
        }}
      />
    ),
  },
  "sign-in-busy": {
    label: "SENDBOX is busy",
    title: signIn.title,
    screen: (
      <LoginForm
        values={signInValues}
        initial={{ alert: { text: problems.busy, tone: "error" } }}
      />
    ),
  },
  "not-responding": {
    label: "SENDBOX isn't responding",
    title: signIn.title,
    screen: (
      <LoginForm
        values={signInValues}
        initial={{ alert: { text: problems.notResponding, tone: "error" } }}
      />
    ),
  },
  "password-changed": {
    label: "After choosing a new password",
    title: signIn.title,
    screen: (
      <LoginForm
        values={{ identifier: email, password: "" }}
        previewNotice={choose.done}
      />
    ),
  },
  "account-ready": {
    label: "After setting up the account",
    title: signIn.title,
    screen: (
      <LoginForm
        values={{ identifier: email, password: "" }}
        previewNotice={invite.done}
      />
    ),
  },
  "signing-in": {
    label: "Signing in",
    title: signIn.title,
    screen: <LoginForm values={signInValues} initial={{ busy: true }} />,
  },
  "sign-in-empty": {
    label: "Something missing",
    title: signIn.title,
    screen: (
      <LoginForm
        initial={{
          errors: {
            identifier: signIn.identifierMissing,
            password: signIn.passwordMissing,
          },
        }}
      />
    ),
  },
}

export const passwordScreens: Record<string, PreviewScreen> = {
  "sending-link": {
    label: "Sending the link",
    title: authCopy.forgotPassword.title,
    screen: <ForgotPasswordForm value={email} initial={{ busy: true }} />,
  },
  "forgot-empty": {
    label: "Email missing",
    title: authCopy.forgotPassword.title,
    screen: (
      <ForgotPasswordForm
        initial={{ errors: { email: authCopy.email.missing } }}
      />
    ),
  },
  "check-inbox": {
    label: "Check your inbox",
    title: authCopy.checkInbox.title,
    screen: <CheckInbox email={email} />,
  },
  "sent-again": {
    label: "Sent again",
    title: authCopy.checkInbox.title,
    screen: <CheckInbox email={email} sentAgain />,
  },
  "choose-password": {
    label: "Choose a new password",
    title: choose.title,
    screen: <ChoosePasswordForm email={email} />,
  },
  "rule-met": {
    label: "Password rule met",
    title: choose.title,
    screen: (
      <ChoosePasswordForm email={email} values={{ password, repeat: "" }} />
    ),
  },
  "too-short": {
    label: "Password too short",
    title: choose.title,
    screen: (
      <ChoosePasswordForm
        email={email}
        values={{ password: "sample", repeat: "" }}
        initial={{ errors: { "new-password": newPassword.short } }}
      />
    ),
  },
  "too-long": {
    label: "Password too long",
    title: choose.title,
    screen: (
      <ChoosePasswordForm
        email={email}
        values={{ password: "sample ".repeat(20), repeat: "" }}
        initial={{ errors: { "new-password": newPassword.long } }}
      />
    ),
  },
  "same-as-account": {
    label: "Password is the email",
    title: choose.title,
    screen: (
      <ChoosePasswordForm
        email={email}
        values={{ password: email, repeat: email }}
        initial={{ errors: { "new-password": newPassword.sameAsAccount } }}
      />
    ),
  },
  mismatch: {
    label: "Passwords don't match",
    title: choose.title,
    screen: (
      <ChoosePasswordForm
        email={email}
        values={{ password, repeat: "sample" }}
        initial={{ errors: { "repeat-password": newPassword.mismatch } }}
      />
    ),
  },
  "saving-password": {
    label: "Saving",
    title: choose.title,
    screen: (
      <ChoosePasswordForm
        email={email}
        values={{ password, repeat: password }}
        initial={{ busy: true }}
      />
    ),
  },
  "checking-link": {
    label: "Checking the link",
    title: choose.title,
    screen: <CheckingLink />,
  },
  "check-failed": {
    label: "Link could not be checked",
    title: choose.title,
    screen: <CheckFailed text={authCopy.linkCheck.noConnection} />,
  },
  "link-expired": {
    label: "Link expired or used",
    title: authCopy.linkExpired.title,
    screen: <LinkExpired />,
  },
}

/** The first visit of someone who was invited. */
export const inviteScreens: Record<string, PreviewScreen> = {
  "set-up-account": {
    label: "Set up your account",
    title: invite.title,
    screen: <AcceptInviteForm email={email} />,
  },
  "account-missing": {
    label: "Something missing",
    title: invite.title,
    screen: (
      <AcceptInviteForm
        email={email}
        initial={{
          errors: {
            username: invite.usernameMissing,
            "new-password": newPassword.short,
          },
        }}
      />
    ),
  },
  "username-short": {
    label: "Username too short",
    title: invite.title,
    screen: (
      <AcceptInviteForm
        email={email}
        values={{ ...inviteValues, username: "jd" }}
        initial={{ errors: { username: invite.usernameShort } }}
      />
    ),
  },
  "username-characters": {
    label: "Username with wrong characters",
    title: invite.title,
    screen: (
      <AcceptInviteForm
        email={email}
        values={{ ...inviteValues, username: "jane doe!" }}
        initial={{ errors: { username: invite.usernameCharacters } }}
      />
    ),
  },
  "username-taken": {
    label: "Username already taken",
    title: invite.title,
    screen: (
      <AcceptInviteForm
        email={email}
        values={inviteValues}
        initial={{ errors: { username: invite.usernameTaken } }}
      />
    ),
  },
  "account-mismatch": {
    label: "Passwords don't match",
    title: invite.title,
    screen: (
      <AcceptInviteForm
        email={email}
        values={{ ...inviteValues, repeat: "sample" }}
        initial={{ errors: { "repeat-password": newPassword.mismatch } }}
      />
    ),
  },
  "creating-account": {
    label: "Creating the account",
    title: invite.title,
    screen: (
      <AcceptInviteForm
        email={email}
        values={inviteValues}
        initial={{ busy: true }}
      />
    ),
  },
  "account-failed": {
    label: "Connection problem",
    title: invite.title,
    screen: (
      <AcceptInviteForm
        email={email}
        values={inviteValues}
        initial={{ alert: { text: invite.noConnection, tone: "error" } }}
      />
    ),
  },
  "invitation-expired": {
    label: "Invitation expired or used",
    title: authCopy.invitationExpired.title,
    screen: <InvitationExpired />,
  },
}

export const homeScreens: Record<string, PreviewScreen> = {
  "signed-in": {
    label: "Signed in",
    title: "Home",
    screen: <SignedIn username="jane.doe" email={email} />,
  },
  "sign-out-failed": {
    label: "Signing out didn't work",
    title: "Home",
    screen: (
      <SignedIn
        username="jane.doe"
        email={email}
        initial={{
          alert: { text: authCopy.signedIn.noConnection, tone: "error" },
        }}
      />
    ),
  },
}

export const centeredScreens = {
  ...passwordScreens,
  ...inviteScreens,
  ...homeScreens,
}
