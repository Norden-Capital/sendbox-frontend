"use client"

import { Dialog } from "@base-ui/react/dialog"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

import { signOut } from "@/components/auth/signOut"
import { Wordmark } from "@/components/brand/wordmark"
import {
  CloseCircleIcon,
  Logout01Icon,
  MenuIcon,
  ProfileCircleIcon,
  Setting2Icon,
  SidebarLeftIcon,
} from "@/components/icons/iconsax"
import { Button, IconButton } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { appCopy } from "./appCopy"
import { useFrame } from "./frameContext"
import { Initial } from "./marks"
import { sayProblem } from "./messages"
import { problemText } from "./problems"

const copy = appCopy.frame

/** The menu on the desk, at the left. */
export function SideMenu() {
  const { view, setView } = useFrame()
  if (view.menuHidden) return null
  return (
    <aside className="no-scrollbar flex w-58 shrink-0 flex-col overflow-y-auto px-3 pt-3.5 pb-1 phone:hidden">
      <header className="flex h-7.5 shrink-0 items-center justify-between pl-2.5 text-ink">
        <Wordmark />
        <IconButton
          label={copy.hideMenu}
          onClick={() => setView({ menuHidden: true })}
          className="text-foreground"
        >
          <SidebarLeftIcon />
        </IconButton>
      </header>
      <MenuRows className="mt-5 flex-1" />
      <PersonCard />
    </aside>
  )
}

/** The phone has a bar on top instead, with the same menu in a sheet. */
export function PhoneBar() {
  const { popups } = useFrame()
  const [open, setOpen] = useState(false)
  const button = "h-11 font-medium text-ink"
  return (
    <header className="hidden h-14.5 items-center justify-between pr-1 pl-3 text-ink phone:flex">
      <Wordmark />
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger
          render={<Button variant="text" size="text" className={button} />}
        >
          {copy.menu}
          <MenuIcon />
        </Dialog.Trigger>
        <Dialog.Portal container={popups}>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-(--veil)" />
          <Dialog.Popup
            aria-label={copy.menu}
            className="lit-dialog no-scrollbar fixed inset-x-1.5 top-1.5 z-40 max-h-[calc(100svh-12px)] overflow-y-auto rounded-[26px] border border-line-strong px-3 pb-3 shadow-popup outline-none"
          >
            <header className="flex h-14.5 items-center justify-between pl-1.5 text-ink">
              <Wordmark />
              <Dialog.Close
                render={<Button variant="text" size="text" className={button} />}
              >
                {appCopy.buttons.close}
                <CloseCircleIcon />
              </Dialog.Close>
            </header>
            <MenuRows className="mt-1 mb-3" onOpen={() => setOpen(false)} />
            <PersonCard />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  )
}

function MenuRows({
  className,
  onOpen,
}: {
  className: string
  onOpen?: () => void
}) {
  const { me } = useFrame()
  const isOwner = me.role === "OWNER"
  return (
    <nav aria-label={copy.main} className={cn("flex flex-col", className)}>
      {isOwner && (
        <>
          <p className="flex h-9.5 items-center gap-2.75 px-2.75 font-semibold text-ink phone:h-12 phone:text-[15.5px]">
            <Setting2Icon className="size-4.5" />
            {copy.manage}
          </p>
          <ul className="pl-7">
            <Branch>
              <MenuLink href="/users" onOpen={onOpen}>
                {copy.users}
              </MenuLink>
            </Branch>
            <Branch last>
              <MenuLink href="/activity" onOpen={onOpen}>
                {copy.activity}
              </MenuLink>
            </Branch>
          </ul>
        </>
      )}
      {/* The owner's own row is at the bottom, a member's is the only one. */}
      <div className={isOwner ? "mt-auto" : undefined}>
        <MenuLink href="/account" onOpen={onOpen} top>
          <ProfileCircleIcon className="size-4.5" />
          {copy.account}
        </MenuLink>
      </div>
    </nav>
  )
}

/** A row below another one, with the line that leads to it. */
function Branch({
  last,
  children,
}: {
  last?: boolean
  children: React.ReactNode
}) {
  return (
    <li
      className={cn(
        "relative before:absolute before:-top-1 before:-left-1.75 before:h-5.5 before:w-1.75 before:rounded-bl-[5px] before:border-b before:border-l before:border-tree phone:before:h-7",
        !last &&
          "after:absolute after:top-2.5 after:-bottom-1.5 after:-left-1.75 after:border-l after:border-tree phone:after:top-3.5"
      )}
    >
      {children}
    </li>
  )
}

function MenuLink({
  href,
  top,
  onOpen,
  children,
}: {
  href: string
  top?: boolean
  onOpen?: () => void
  children: React.ReactNode
}) {
  const path = usePathname()
  const chosen = path === href || path.startsWith(`${href}/`)
  return (
    <Link
      href={href}
      onClick={onOpen}
      aria-current={chosen ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.75 rounded-[11px] border border-transparent font-medium outline-offset-2 outline-ring transition-colors focus-visible:outline-2",
        top
          ? "h-9.5 px-2.75 phone:h-12 phone:text-[15.5px]"
          : "h-8.5 px-3 phone:h-11.5 phone:text-[15.5px]",
        chosen
          ? "raised font-[550] text-ink shadow-raised"
          : "hover:bg-accent hover:text-ink"
      )}
    >
      {children}
    </Link>
  )
}

/** Who is signed in, and the way out. */
function PersonCard() {
  const { me } = useFrame()
  const [leaving, setLeaving] = useState(false)

  async function leave() {
    setLeaving(true)
    const error = await signOut()
    // A full load: nothing about this person stays in memory.
    if (!error) return location.replace("/login")
    setLeaving(false)
    sayProblem(problemText(error))
  }

  return (
    <div className="mt-2.5 rounded-[17px] border bg-card p-2.5">
      <div className="flex min-w-0 items-center gap-2.25">
        <Initial name={me.username} />
        <div className="min-w-0 flex-1">
          <b className="block truncate text-[13px]/4.5 font-[550] text-ink phone:text-[14.5px]/4.5">
            {me.username}
          </b>
          <small
            title={me.email}
            className="block truncate text-xs/4.25 tracking-[-0.015em] text-muted-foreground phone:text-[13px]/4.25"
          >
            {me.email}
          </small>
        </div>
      </div>
      <Button
        size="small"
        busy={leaving && copy.signingOut}
        onClick={leave}
        className="mt-2.5 w-full"
      >
        <Logout01Icon />
        {copy.signOut}
      </Button>
    </div>
  )
}
