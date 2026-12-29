import { Wordmark } from "@/components/brand/wordmark"
import { DarkCanvas } from "@/components/entry/darkCanvas"
import { entryGlow, entryPage } from "@/components/entry/entryStyles"
import { cn } from "@/lib/utils"

import { authCopy } from "./authCopy"
import { EmailWall } from "./emailWall"

/** Sign in: form on the left, panel with the wall on the right from 1024px. */
export function SplitShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        entryPage,
        "lg:grid lg:grid-cols-[var(--form-column)_minmax(0,1fr)]"
      )}
    >
      <DarkCanvas />
      <div aria-hidden className={cn(entryGlow, "lg:hidden")} />
      <main className="relative flex min-h-svh flex-col px-5 pt-5.5 pb-6 lg:pt-9 lg:pr-10 lg:pb-8 lg:pl-12">
        <Wordmark />
        {children}
      </main>
      <Panel />
    </div>
  )
}

function Panel() {
  const { label, headline, text } = authCopy.panel
  return (
    <section
      aria-label={label}
      className="sticky top-2 isolate my-2 mr-2 hidden h-[calc(100svh-16px)] min-h-120 overflow-hidden rounded-(--panel-radius) border-6 border-(--panel-rim) bg-background lg:block"
    >
      <EmailWall />
      <div
        aria-hidden
        className="entry-panel-glow pointer-events-none absolute inset-0"
      />
      <div className="absolute inset-x-10 bottom-10">
        <h2 className="text-(length:--panel-heading-size)/(--panel-heading-line) font-semibold tracking-(--heading-tracking)">
          {headline[0]} <br />
          {headline[1]}
        </h2>
        <p className="mt-3 max-w-80 text-balance text-muted-foreground">{text}</p>
      </div>
    </section>
  )
}
