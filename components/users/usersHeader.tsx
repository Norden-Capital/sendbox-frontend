"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { PageTitle } from "@/components/app/screen"
import { UserAddIcon } from "@/components/icons/iconsax"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { usePeople } from "./peopleContext"
import { usersCopy as copy } from "./usersCopy"

/** The title and the two tabs, the same above the users and the invitations. */
export function UsersHeader({
  onInvite,
  children,
}: {
  onInvite: () => void
  /** Another button in the title, for phones. */
  children?: React.ReactNode
}) {
  const { everyone, invitations, notSent } = usePeople()
  return (
    <>
      <PageTitle title={copy.title} lead={copy.lead}>
        <Button
          variant="strong"
          size="title"
          onClick={onInvite}
          className="phone:flex-1"
        >
          <UserAddIcon />
          {copy.invite}
        </Button>
        {children}
      </PageTitle>
      <nav
        aria-label={copy.tabs}
        className="mt-3 flex shrink-0 gap-5 border-b phone:mt-2.5"
      >
        <Tab href="/users" count={everyone}>
          {copy.title}
        </Tab>
        <Tab href="/users/invitations" count={invitations.data?.length || undefined}>
          {copy.invitations}
          {notSent ? (
            <span className="order-last text-amber">{copy.notSent(notSent)}</span>
          ) : null}
        </Tab>
      </nav>
    </>
  )
}

function Tab({
  href,
  count,
  children,
}: {
  href: string
  count?: number
  children: React.ReactNode
}) {
  const chosen = usePathname() === href
  return (
    <Link
      href={href}
      aria-current={chosen ? "page" : undefined}
      className={cn(
        "relative flex h-9 items-center gap-1.75 rounded-md font-medium outline-offset-2 outline-ring focus-visible:outline-2 phone:h-11.5 phone:text-[14.5px]",
        chosen
          ? "text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-sm after:bg-ink"
          : "text-muted-foreground hover:text-ink"
      )}
    >
      {children}
      {count !== undefined && (
        <span className="min-w-4.75 rounded-md bg-track px-1.25 text-center text-[11.5px]/4.5 text-foreground tabular-nums">
          {count}
        </span>
      )}
    </Link>
  )
}
