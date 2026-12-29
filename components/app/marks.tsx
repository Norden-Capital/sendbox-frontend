import { cn } from "@/lib/utils"

const hues = [257, 200, 160, 75, 30, 310]

/** The first letter of a username, in one of six quiet tints that stays the same. */
export function Initial({
  name,
  size = "normal",
  off,
}: {
  name: string
  /** "card" is for the lists on a phone. */
  size?: "small" | "normal" | "card" | "big"
  /** Grey, for somebody who is turned off. */
  off?: boolean
}) {
  const sum = [...name].reduce((n, c) => n * 31 + c.charCodeAt(0), 7)
  return (
    <span
      aria-hidden
      style={{ "--hue": hues[sum % hues.length] } as React.CSSProperties}
      className={cn(
        "grid shrink-0 place-items-center bg-linear-to-b from-[light-dark(oklch(0.95_0.035_var(--hue)),oklch(0.38_0.07_var(--hue)))] to-[light-dark(oklch(0.905_0.055_var(--hue)),oklch(0.28_0.05_var(--hue)))] font-semibold text-[light-dark(oklch(0.42_0.1_var(--hue)),oklch(0.88_0.06_var(--hue)))] uppercase shadow-[inset_0_0_0_1px_rgb(127_127_140/0.12),inset_0_1px_0_rgb(255_255_255/0.1)]",
        size === "small" && "size-5.5 rounded-[7px] text-[10.5px]",
        size === "normal" && "size-8 rounded-[10px] text-[13px]",
        size === "card" && "mt-0.5 size-9 rounded-[11px] text-[15px]",
        size === "big" && "size-10.5 rounded-[13px] text-[17px]",
        off && "grayscale"
      )}
    >
      {name[0]}
    </span>
  )
}

/** An icon in a small raised square. Amber means: have a look. */
export function Mark({
  icon: Icon,
  size = "normal",
  amber,
}: {
  icon: React.ComponentType<{ className?: string }>
  size?: "normal" | "card" | "big"
  amber?: boolean
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center border",
        size === "normal" && "size-8 rounded-[10px]",
        size === "card" && "mt-0.5 size-9 rounded-[11px]",
        size === "big" && "size-10.5 rounded-[13px]",
        amber ? "border-amber-line bg-amber-soft text-amber" : "raised"
      )}
    >
      <Icon className={size === "big" ? "size-5.25" : "size-4.5"} />
    </span>
  )
}

export type Tone = "green" | "amber" | "blue" | "off"

/** A colored dot and a word, in lists. */
export function Status({ tone, children }: { tone: Tone; children: string }) {
  return (
    <span
      className={cn(
        "flex items-center gap-1.75 whitespace-nowrap phone:text-[13px]",
        tone === "off" && "text-muted-foreground"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.75 shrink-0 rounded-full",
          tone === "green" && "bg-green",
          tone === "amber" && "bg-amber-bar",
          tone === "blue" && "bg-blue-bar",
          tone === "off" && "border-[1.5px] border-muted-foreground"
        )}
      />
      {children}
    </span>
  )
}

/** The same as a small label, in the info panel. */
export function Tag({ tone, children }: { tone?: Tone; children: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5.75 items-center gap-1.5 rounded-[7px] border border-line-strong bg-card px-2 text-xs font-medium before:size-1 before:rounded-full before:bg-current",
        tone === "green" && "border-green-line bg-green-soft text-green",
        tone === "amber" && "border-amber-line bg-amber-soft text-amber",
        tone === "blue" && "border-blue-line bg-blue-soft text-blue"
      )}
    >
      {children}
    </span>
  )
}

/** A quiet label behind a name, such as "You". */
export function Note({ children }: { children: string }) {
  return (
    <span className="ml-1.5 inline-block rounded-[5px] bg-track px-1.25 align-[1px] text-[11px]/4 font-medium">
      {children}
    </span>
  )
}
