import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/** Buttons on the signed-in pages. The sign-in pages have theirs in components/entry. */
const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.75 border border-transparent whitespace-nowrap outline-offset-2 outline-ring transition-colors focus-visible:outline-2 disabled:cursor-default disabled:opacity-60 aria-disabled:cursor-progress [&_svg]:size-4.25 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /** One on each page or dialog. */
        strong:
          "bg-linear-to-b from-(--strong-1) to-(--strong-2) to-75% font-[550] text-primary-foreground shadow-[0_1px_2px_rgb(19_20_24/0.3),0_4px_10px_-4px_rgb(19_20_24/0.4),inset_0_1px_0_rgb(255_255_255/0.16)] hover:to-(--strong-1) not-aria-disabled:active:translate-y-px",
        normal:
          "raised font-[550] text-ink shadow-raised hover:border-line-strong disabled:text-muted-foreground disabled:shadow-none not-aria-disabled:not-disabled:active:translate-y-px",
        /** For what can't be undone easily. */
        risk: "bg-linear-to-b from-(--risk-1) to-(--risk-2) font-[550] text-white hover:from-(--risk-2) not-aria-disabled:active:translate-y-px",
        text: "font-[450] hover:bg-accent hover:text-ink",
        icon: "hover:bg-accent hover:text-ink aria-expanded:bg-accent aria-expanded:text-ink",
      },
      size: {
        normal:
          "h-8.25 rounded-[9px] px-3.25 text-[13px] phone:h-11 phone:rounded-xl phone:px-3.75 phone:text-sm",
        small:
          "h-7.25 rounded-lg px-2.75 text-[12.5px] phone:h-11 phone:rounded-xl phone:px-3.75 phone:text-sm",
        title:
          "h-9.5 rounded-xl px-3.75 text-[13.5px] phone:h-11.5 phone:rounded-[13px] phone:text-[14.5px]",
        dialog:
          "h-9 rounded-[11px] px-3.75 text-[13px] phone:h-12 phone:flex-1 phone:rounded-[14px] phone:text-[15px]",
        text: "h-8 rounded-lg px-2.25 text-[13px] phone:h-11",
        icon: "size-7.5 rounded-lg phone:size-11 phone:rounded-xl [&_svg]:size-4.5",
      },
    },
    defaultVariants: { variant: "normal", size: "normal" },
  }
)

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** What it says while it waits. The keyboard focus stays on it. */
    busy?: string | false
  }

export function Button({
  variant,
  size,
  busy = false,
  className,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const waiting = busy !== false
  return (
    <button
      type="button"
      aria-disabled={waiting || undefined}
      onClick={waiting ? (event) => event.preventDefault() : onClick}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {waiting ? (
        <>
          <span className="size-3.5 animate-spin rounded-full border-2 border-current/28 border-t-current [animation-duration:0.8s] motion-reduce:[animation-duration:2.4s]" />
          {busy}
        </>
      ) : (
        children
      )}
    </button>
  )
}

/** Only the picture shows; `label` is its name and its tooltip. */
export function IconButton({
  label,
  ...props
}: Omit<ButtonProps, "variant" | "size"> & { label: string }) {
  return (
    <Button
      variant="icon"
      size="icon"
      aria-label={label}
      title={label}
      {...props}
    />
  )
}

export { buttonVariants }
