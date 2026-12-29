"use client"

import { useRouter } from "next/navigation"
import { useEffect, useEffectEvent, useLayoutEffect } from "react"

import {
  ArrowLeft02Icon,
  type IconProps,
  SidebarLeftIcon,
  SidebarRightIcon,
} from "@/components/icons/iconsax"
import { Button, IconButton } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { appCopy } from "./appCopy"
import { useFrame } from "./frameContext"
import { InfoPanel } from "./infoPanel"
import { PanelLight } from "./panelLight"

const copy = appCopy.frame

/** One signed-in page: the main panel, and the info panel if it has one. */
export function Screen({
  path,
  actions,
  info,
  infoName = copy.info,
  arrivesOpen = false,
  children,
}: {
  /** Where this page is, from the top of the menu down. */
  path: { icon: React.ComponentType<IconProps>; text: string }[]
  /** Quiet buttons at the right of the path. */
  actions?: React.ReactNode
  /** What the info panel says. Without it there is no panel. */
  info?: React.ReactNode
  infoName?: string
  /** A link led to something in the info panel: shows it on small windows too. */
  arrivesOpen?: boolean
  children: React.ReactNode
}) {
  const router = useRouter()
  const { view, setView, openInfo, openOver, closeOver } = useFrame()

  // The next page starts without this one's panel over it.
  useLayoutEffect(() => closeOver, [closeOver])

  const arrive = useEffectEvent(() => {
    if (arrivesOpen) openOver()
  })
  useEffect(() => arrive(), [])

  return (
    <>
      <main className="panel lit-main relative isolate flex min-h-0 min-w-0 flex-1 flex-col px-6.5 pt-3 phone:px-4 phone:pt-5.5">
        <PanelLight />
        <div className="-mx-1.5 flex h-8.5 shrink-0 items-center gap-2.5 text-[13px] phone:hidden">
          {view.menuHidden && (
            <IconButton
              label={copy.showMenu}
              onClick={() => setView({ menuHidden: false })}
            >
              <SidebarLeftIcon />
            </IconButton>
          )}
          <IconButton
            label={copy.back}
            onClick={() => (history.length > 1 ? router.back() : router.push("/"))}
            className="-mr-1.5"
          >
            <ArrowLeft02Icon />
          </IconButton>
          <span className="h-4 w-px bg-line-strong" />
          <ol
            aria-label={copy.path}
            className="flex min-w-0 flex-1 items-center gap-2 pl-1"
          >
            {path.map(({ icon: Icon, text }, index) => (
              <li
                key={text}
                aria-current={index === path.length - 1 ? "page" : undefined}
                className="flex items-center gap-2 font-[450] not-first:before:mr-1.25 not-first:before:ml-px not-first:before:size-1.25 not-first:before:rotate-45 not-first:before:border-t not-first:before:border-r not-first:before:border-muted-foreground not-first:before:opacity-55 aria-[current]:text-ink"
              >
                <Icon className="size-4.25" />
                {text}
              </li>
            ))}
          </ol>
          {actions}
          {info && (
            <Button
              variant="text"
              size="text"
              onClick={openInfo}
              className={cn(!view.infoClosed && "hidden narrow:inline-flex")}
            >
              <SidebarRightIcon />
              {infoName}
            </Button>
          )}
        </div>
        {children}
      </main>
      {info && <InfoPanel name={infoName}>{info}</InfoPanel>}
    </>
  )
}

export function PageTitle({
  title,
  lead,
  children,
}: {
  title: string
  lead: string
  /** The page's main buttons. */
  children?: React.ReactNode
}) {
  return (
    <div className="mt-3 flex shrink-0 items-center justify-between gap-5 phone:mt-0 phone:block">
      <div>
        <h1 className="text-[28px]/8.5 font-semibold tracking-[-0.035em] text-ink phone:text-[27px]/8.5">
          {title}
        </h1>
        <p className="mt-0.75 text-sm/5 text-muted-foreground phone:text-[14.5px]/5.25">
          {lead}
        </p>
      </div>
      {children && <div className="flex gap-2 phone:mt-4">{children}</div>}
    </div>
  )
}
