import { cva } from "class-variance-authority"

/** Buttons on the sign-in, password and error pages. Colors and sizes: app/entry.css. */
export const entryButton = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2.5 font-medium outline-none transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring focus-visible:outline-solid aria-disabled:translate-none aria-disabled:cursor-default",
  {
    variants: {
      shape: {
        form: "h-(--control-height) w-full rounded-(--control-radius) text-(length:--entry-text)/[1.5] tracking-(--entry-tracking)",
        pill: "h-(--error-button-height) rounded-full px-5.25 text-sm/5",
      },
      tone: {
        primary:
          "bg-primary text-primary-foreground hover:bg-(--primary-hover) aria-disabled:bg-(--primary-busy)",
        quiet:
          "bg-card text-foreground hover:bg-(--quiet-hover) aria-disabled:bg-card aria-disabled:text-muted-foreground",
      },
    },
    defaultVariants: { shape: "form", tone: "primary" },
  }
)

export const entryLink =
  "rounded-[4px] text-foreground underline decoration-(--link-line) [text-decoration-thickness:1px] underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"

/** The whole page of the sign-in, password and invitation screens. */
export const entryPage =
  "dark entry relative min-h-svh bg-background text-(length:--entry-text)/(--entry-line) text-foreground"

export const entryGlow = "entry-glow pointer-events-none absolute inset-0"
