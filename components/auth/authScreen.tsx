import Link from "next/link"

import { entryLink } from "@/components/entry/entryStyles"
import { ArrowLeft2Icon, type IconProps } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import { authCopy } from "./authCopy"
import { ScreenHeading } from "./screenHeading"

/** The sign-in screen, in SplitShell. */
export function SignInScreen({
  title,
  lead,
  children,
}: {
  title: string
  lead: string
  children: React.ReactNode
}) {
  return (
    <>
      <div className="mx-auto mt-[max(40px,var(--form-top))] w-full max-w-(--form-width) lg:mt-[max(36px,var(--form-top))]">
        <ScreenHeading>{title}</ScreenHeading>
        <p className="mt-3 mb-(--lead-gap) text-pretty text-muted-foreground">
          {lead}
        </p>
        {children}
      </div>
      <LegalLine start={authCopy.legal.signIn} className="mt-auto pt-9" />
    </>
  )
}

/**
 * Any other screen, in CenteredShell: heading, sentence and whatever follows,
 * with an optional icon above. Fields and their messages stay left-aligned.
 */
export function AuthScreen({
  icon: Icon,
  title,
  lead,
  legal = authCopy.legal.other,
  children,
}: {
  icon?: React.ComponentType<IconProps>
  title: string
  lead: React.ReactNode
  /** Starts the line about terms and privacy. */
  legal?: string
  children: React.ReactNode
}) {
  return (
    <>
      <div className="mx-auto w-full max-w-(--form-width) py-9">
        <div className="mb-(--lead-gap) text-center">
          {Icon && <Icon className="mx-auto mb-3.5 size-(--form-icon-size)" />}
          <ScreenHeading>{title}</ScreenHeading>
          <p className="mt-3 text-balance text-muted-foreground">{lead}</p>
        </div>
        {children}
      </div>
      <LegalLine start={legal} className="self-end text-center text-balance" />
    </>
  )
}

/** Part of a sentence that stands out, such as an email address. */
export function Strong({ children }: { children: string }) {
  return (
    <b className="font-medium wrap-anywhere text-foreground">{children}</b>
  )
}

/** Those pages don't exist yet, so nothing is fetched ahead of a click. */
function LegalLine({ start, className }: { start: string; className: string }) {
  const { terms, and, privacy } = authCopy.legal
  const link = cn(entryLink, "py-1 text-inherit hover:text-foreground")
  return (
    <footer
      className={cn(
        "text-xs/4.5 tracking-(--entry-tracking) text-muted-foreground",
        className
      )}
    >
      {start}{" "}
      <Link href="/terms" prefetch={false} className={link}>
        {terms}
      </Link>{" "}
      {and}{" "}
      <Link href="/privacy" prefetch={false} className={link}>
        {privacy}
      </Link>
      .
    </footer>
  )
}

const belowForm = "text-sm/5.25 tracking-(--entry-tracking) text-muted-foreground"

/** A plain line under the form, as close to the button as AuthLinks. */
export function AuthNote({ children }: { children: React.ReactNode }) {
  return <p className={cn("mt-3", belowForm)}>{children}</p>
}

/**
 * Links in the middle under the form. Together with their own space they start
 * 12px below the button, and their tap area ends right under it. Without a
 * button they move closer to the sentence instead.
 */
export function AuthLinks({ children }: { children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "mt-1 flex flex-wrap justify-center gap-x-5 [div+&]:-mt-4",
        belowForm
      )}
    >
      {children}
    </p>
  )
}

export function AuthLink({
  className,
  ...props
}: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        entryLink,
        // The tap area is a little larger than what is seen.
        "relative inline-block py-2 font-medium after:absolute after:-inset-x-2 after:-inset-y-1",
        className
      )}
      {...props}
    />
  )
}

/** Always leads to the sign-in page, also for someone who came from an email. */
export function BackToSignIn() {
  const { text, name } = authCopy.back
  return (
    <AuthLink
      href="/login"
      aria-label={name}
      className="inline-flex items-center gap-1.5"
    >
      {/* Pulled left by its empty side, so the visible shape is centered or aligned. */}
      <ArrowLeft2Icon className="-ml-[6.13px] size-4.5" />
      {text}
    </AuthLink>
  )
}

/**
 * A small link on the row of a field's label, at its right edge. It can be
 * tapped from the field above down to its own field.
 */
export function LabelLink(props: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className="absolute top-0 right-0 rounded-[4px] text-(length:--small-text)/(--small-line) text-muted-foreground outline-none transition-colors after:absolute after:-inset-x-2 after:top-[calc(var(--field-gap)*-1)] after:-bottom-1.5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      {...props}
    />
  )
}
