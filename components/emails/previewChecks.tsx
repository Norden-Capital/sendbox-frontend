"use client"

import { useState } from "react"

import { ArrowLeft2Icon, TickIcon } from "@/components/icons/iconsax"
import { gmailCutsAt } from "@/lib/email/export"
import type { Checks, Spot } from "@/lib/email/checks"
import { cn } from "@/lib/utils"

import { emailsCopy } from "./emailsCopy"

const copy = emailsCopy.preview.checks

type Result = {
  what: keyof Checks
  /** Nothing if all is well */
  problem?: { title: string; text: string; spots: Spot[] }
  /** What to say when all is well. Nothing if there was nothing to check */
  passed?: string
}

/** The ones that hurt most come first. */
function resultsOf(checks: Checks): Result[] {
  const { links, pictures, unsubscribe, samples, size } = checks
  return [
    {
      what: "links",
      passed: copy.links.passed(links.all),
      problem: links.nowhere.length
        ? {
            title: copy.links.title(links.nowhere.length, links.all),
            text: !links.empty
              ? copy.links.example
              : links.example
                ? copy.links.both
                : copy.links.empty,
            spots: links.nowhere,
          }
        : undefined,
    },
    {
      what: "pictures",
      passed: pictures.all ? copy.pictures.passed : undefined,
      problem: pictures.without.length
        ? {
            title: copy.pictures.title(pictures.without.length),
            text: copy.pictures.text,
            spots: pictures.without,
          }
        : undefined,
    },
    {
      what: "unsubscribe",
      // If it leads nowhere, the links say so already.
      passed: unsubscribe === "works" ? copy.unsubscribe.passed : undefined,
      problem:
        unsubscribe === "missing" ? { ...copy.unsubscribe, spots: [] } : undefined,
    },
    {
      what: "samples",
      passed: copy.samples.passed,
      problem: samples.spots.length
        ? {
            title: copy.samples.title(samples.spots.length),
            text: copy.samples.text(
              samples.kinds.map((kind) => copy.samples.names[kind])
            ),
            spots: samples.spots,
          }
        : undefined,
    },
    sizeOf(size),
  ]
}

const sizeOf = ({ kb, isLong }: Checks["size"]): Result => ({
  what: "size",
  passed: copy.size.passed(kb),
  problem: isLong
    ? {
        title: kb > gmailCutsAt ? copy.size.tooLong(kb) : copy.size.nearly(kb),
        text: copy.size.text(gmailCutsAt),
        spots: [],
      }
    : undefined,
})

/** In one of ours, only what stays as it is can be checked. */
const resultsOfReadyMade = ({ unsubscribe, size }: Checks): Result[] => [
  {
    what: "unsubscribe",
    passed: unsubscribe === "missing" ? undefined : copy.unsubscribe.passed,
  },
  sizeOf(size),
]

function examplesIn({ links, samples }: Checks) {
  const { links: linkNames, logo, address, text } = copy.examples
  return text([
    ...(links.example ? [linkNames] : []),
    ...(samples.kinds.includes("logo") ? [logo] : []),
    ...(samples.kinds.includes("address") ? [address] : []),
  ])
}

/**
 * What can be known about an email before it is sent: first what is worth a look, and
 * below it what is fine.
 */
export function PreviewChecks({
  checks,
  isReadyMade,
  shown,
  onShow,
}: {
  checks: Checks
  /** All in it is still an example, as it should be. */
  isReadyMade: boolean
  /** What is marked in the email, and which of them is in sight */
  shown?: { what: keyof Checks; at: number }
  onShow: (what: keyof Checks, spots: Spot[]) => void
}) {
  const [open, setOpen] = useState(false)
  const results = isReadyMade ? resultsOfReadyMade(checks) : resultsOf(checks)
  const passed = results.filter(({ problem, passed }) => !problem && passed)
  const count = results.filter(({ problem }) => problem).length
  const hasLine = isReadyMade || !count
  return (
    <section aria-label={copy.title}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[15px]/5 text-ink">{copy.title}</h3>
        {count > 0 && (
          <p className="flex items-center gap-1.75 text-[13px]/5">
            <span aria-hidden className="size-1.75 rounded-full bg-(--note)" />
            {copy.toLookAt(count)}
          </p>
        )}
      </div>
      {hasLine && (
        <p className="mt-2 text-[13px]/4.75 text-pretty text-muted-foreground">
          {isReadyMade ? examplesIn(checks) : copy.allWell}
        </p>
      )}
      <ul>
        {results.map(({ what, problem }) => {
          if (!problem) return null
          const { title, text, spots } = problem
          const at = shown?.what === what ? shown.at : undefined
          const does =
            at === undefined ? copy.show : at + 1 < spots.length ? copy.next : copy.hide
          return (
            <li key={what} className="flex items-start gap-2.5 pt-3.5">
              <span
                aria-hidden
                className="mt-1.5 size-2 shrink-0 rounded-full bg-(--note)"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[14px]/5 text-ink">{title}</p>
                <p className="mt-0.5 text-[13px]/4.75 text-pretty text-muted-foreground">
                  {text}
                </p>
              </div>
              {spots.length > 0 && (
                <button
                  type="button"
                  aria-label={`${does}: ${title}`}
                  onClick={() => onShow(what, spots)}
                  className="-mt-1 h-7.5 min-w-15 shrink-0 cursor-pointer rounded-[10px] bg-(--quiet) px-3 text-[13px]/5 text-ink outline-offset-2 outline-ring hover:bg-(--quiet-hover) focus-visible:outline-2"
                >
                  {does}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {passed.length > 0 && (
        <div className="mt-4 border-t border-(--part) pt-3.5">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex cursor-pointer items-center gap-2.5 rounded-md text-[13.5px]/5 outline-offset-4 outline-ring hover:text-ink focus-visible:outline-2"
          >
            <TickIcon className="-mx-0.75 size-3.5 text-(--fine)" />
            {copy.passed(passed.length)}
            <ArrowLeft2Icon
              className={cn(
                "-ml-1 size-4.5 transition-transform duration-200 motion-reduce:transition-none",
                open ? "rotate-90" : "-rotate-90"
              )}
            />
          </button>
          {open && (
            <ul className="mt-2 grid gap-1.5 pl-4.5 text-[13px]/4.75 text-muted-foreground">
              {passed.map(({ what, passed }) => (
                <li key={what}>{passed}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
