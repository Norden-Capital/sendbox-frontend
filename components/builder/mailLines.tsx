"use client"

import { useDates, useMinute } from "@/components/app/dates"
import { useFrame } from "@/components/app/frameContext"

import { builderCopy } from "./builderCopy"
import { sender } from "./sender"

const copy = builderCopy.preview

/** In px of the reader's screen. The same everywhere: what is too long is cut off. */
export const linesHeight = 144

/**
 * What a mail program shows above an email that is open. Only on the screen: it isn't a
 * part of the email. As wide as the screen of the reader, and always light.
 */
export function MailLines({ subject }: { subject: string }) {
  const { email } = useFrame().me
  const { time } = useDates()
  const minute = useMinute()
  const now = minute === null ? undefined : new Date(minute * 60_000).toISOString()
  return (
    <section
      aria-label={copy.name}
      className="sheet-lines bg-white px-[clamp(20px,5%,40px)] text-[14px]/5 text-[#6b6d71] scheme-light"
      style={{ height: linesHeight }}
    >
      <p className="truncate pt-7 text-[22px]/8 text-[#14171e]">{subject}</p>
      <div className="mt-4 flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-[#14171e] text-[16px]/5 font-medium text-white"
        >
          {[...sender.name][0].toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate">
            <span className="font-medium text-[#14171e]">{sender.name}</span>{" "}
            {sender.address}
          </p>
          <p className="truncate">{copy.to(email)}</p>
        </div>
        {now && (
          <time dateTime={now} className="shrink-0">
            {time(now)}
          </time>
        )}
      </div>
    </section>
  )
}
