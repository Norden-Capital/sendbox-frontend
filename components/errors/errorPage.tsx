import Link from "next/link"

import { DarkCanvas } from "@/components/entry/darkCanvas"
import { entryButton, entryLink } from "@/components/entry/entryStyles"
import { cn } from "@/lib/utils"

import { BackLink } from "./backLink"
import type { ErrorAction, ErrorPageContent } from "./errorPages"
import { SwitchAccountLink } from "./switchAccountLink"

/** Widest text at full size, just above "404". A longer word gets smaller. */
const widest = 1640

/** The one template behind every error page. Contents: errorPages.ts. */
export function ErrorPage({
  page,
  onRetry,
}: {
  page: ErrorPageContent
  /** What "Try again" does. Without it, it opens the same address again. */
  onRetry?: () => void
}) {
  const { behind, edges, length, icon: Icon, title, text, action, secondAction } = page
  const ink = edges[1] - edges[0]
  return (
    <div className="dark entry entry-error relative grid min-h-svh place-items-center overflow-x-clip bg-background px-5 py-18 text-(length:--error-text)/(--error-line) text-foreground">
      <DarkCanvas />
      <svg
        aria-hidden
        viewBox={`${edges[0]} -738 ${ink} 758`}
        style={{
          width: `calc(var(--error-behind-size) * ${Math.min(ink, widest) / 1000})`,
        }}
        className="pointer-events-none absolute top-1/2 left-1/2 max-w-none -translate-1/2 overflow-visible select-none"
      >
        <text
          textLength={length}
          lengthAdjust="spacingAndGlyphs"
          className="fill-(--code-fill) stroke-(--code-line) stroke-[1.25px] text-[1000px] font-semibold tracking-[-30px] [paint-order:stroke] [vector-effect:non-scaling-stroke]"
        >
          {behind}
        </text>
      </svg>
      <main className="relative max-w-(--error-width) text-center">
        <Icon className="mx-auto mb-5.5 size-(--error-icon-size)" />
        <h1 className="text-(length:--error-title-size) leading-[1.1] font-semibold tracking-[-0.04em] text-balance">
          {title}
        </h1>
        <p className="mx-auto mt-3.5 mb-6.5 max-w-102.5 text-balance text-muted-foreground">
          {text[0]}
          {text[1] && (
            <>
              {" "}
              <br className="max-[521px]:hidden" />
              {text[1]}
            </>
          )}
        </p>
        <Action
          action={action}
          onRetry={onRetry}
          className={entryButton({ shape: "pill" })}
        />
        {secondAction && (
          <Action
            action={secondAction}
            onRetry={onRetry}
            className={cn(entryLink, "mx-auto mt-2.5 table px-1 py-2.25 text-sm/5.25 font-medium")}
          />
        )}
      </main>
    </div>
  )
}

function Action({
  action: { label, to },
  onRetry,
  className,
}: {
  action: ErrorAction
  onRetry?: () => void
  className: string
}) {
  switch (to) {
    case "home":
    case "signIn":
      return (
        <Link href={to === "home" ? "/" : "/login"} className={className}>
          {label}
        </Link>
      )
    case "switchAccount":
      return (
        <SwitchAccountLink className={className}>{label}</SwitchAccountLink>
      )
    case "back":
      return <BackLink className={className}>{label}</BackLink>
    case "retry":
      return onRetry ? (
        <button type="button" onClick={onRetry} className={className}>
          {label}
        </button>
      ) : (
        // An empty address loads the same page again, even without JavaScript.
        <a href="" className={className}>
          {label}
        </a>
      )
  }
}
