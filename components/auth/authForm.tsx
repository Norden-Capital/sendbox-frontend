"use client"

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react"

import { entryButton } from "@/components/entry/entryStyles"
import { EyeIcon, EyeSlashIcon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import { authCopy } from "./authCopy"

/** What is wrong, by field name, in the order of the fields. */
export type FieldErrors = Record<string, string>

export type AuthFormState = {
  errors?: FieldErrors
  /** `fields` turn red together with the message. */
  alert?: { text: string; tone: "error" | "note"; fields?: string[] }
  busy?: boolean
}

const EMPTY: AuthFormState = {}

const AuthFormContext = createContext<AuthFormState & { alertId?: string }>({})

/** Checks its fields, then sends them. Nothing typed here is stored or logged. */
export function AuthForm({
  initial = EMPTY,
  notice,
  check,
  send,
  children,
}: {
  initial?: AuthFormState
  /** Shown until there is something else to say. */
  notice?: string
  check?: (form: HTMLFormElement) => FieldErrors
  /** Gives what to show next, or nothing when another page is about to open. */
  send: (form: HTMLFormElement) => Promise<AuthFormState | void>
  children: React.ReactNode
}) {
  const form = useRef<HTMLFormElement>(null)
  const [state, setState] = useState(initial)
  const alertId = useId()
  /** The attempt we are waiting for. None once the page is left. */
  const attempt = useRef<symbol>(undefined)

  // The router keeps the pages it hides. Leave no password or old message there.
  useLayoutEffect(() => {
    const element = form.current
    return () => {
      attempt.current = undefined
      element?.reset()
      releaseTitle(element)
      setState(initial)
    }
  }, [initial])

  async function submit() {
    const element = form.current
    if (!element || state.busy) return
    holdTitle(element)
    const errors = check?.(element) ?? {}
    if (Object.keys(errors).length) return show({ errors })

    setState({ busy: true })
    const mine = (attempt.current = Symbol())
    const next = await send(element)
    if (next && mine === attempt.current) show(next)
  }

  function show(next: AuthFormState) {
    setState(next)
    const [first] = Object.keys(next.errors ?? {})
    if (first && form.current) field(form.current, first).focus()
  }

  function clearOnTyping(event: React.InputEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement
    holdTitle(event.currentTarget)
    setState(({ alert, errors, ...rest }) => {
      if (alert || !errors) return rest
      return {
        ...rest,
        errors: Object.fromEntries(
          Object.entries(errors).filter(([key]) => key !== name)
        ),
      }
    })
  }

  const noticeAlert =
    notice && !state.errors
      ? ({ text: notice, tone: "note" } as const)
      : undefined

  return (
    <form
      ref={form}
      noValidate
      aria-busy={state.busy}
      onInput={clearOnTyping}
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
      // Only used when someone submits before the page is ready. Without it the
      // browser would send the form itself, with the password in the address.
      action={() => void submit()}
    >
      <AuthFormContext
        value={{ ...state, alert: state.alert ?? noticeAlert, alertId }}
      >
        {children}
      </AuthFormContext>
    </form>
  )
}

/**
 * Keeps the title of a centered screen where it is, so that messages push down
 * what follows. Without it the title would move up by half their height.
 */
function holdTitle(form: HTMLFormElement) {
  const main = form.closest<HTMLElement>("[data-centered]")
  if (!main || main.style.gridTemplateRows) return
  const { gridTemplateRows, minHeight } = getComputedStyle(main)
  const aboveMiddle = parseFloat(minHeight) / 2 - parseFloat(gridTemplateRows)
  main.style.gridTemplateRows = `minmax(auto, calc(50svh - ${aboveMiddle}px)) auto 1fr`
}

function releaseTitle(form: HTMLFormElement | null) {
  form
    ?.closest<HTMLElement>("[data-centered]")
    ?.style.removeProperty("grid-template-rows")
}

export function field(form: HTMLFormElement, name: string) {
  return form.elements.namedItem(name) as HTMLInputElement
}

export function checkEmail(input: HTMLInputElement): FieldErrors {
  if (!input.value.trim()) return { [input.name]: authCopy.email.missing }
  if (!input.validity.valid) return { [input.name]: authCopy.email.incomplete }
  return {}
}

type FieldProps = React.ComponentProps<"input"> & {
  label: string
  name: string
  /** Shown under the field at all times. */
  note?: React.ReactNode
  /** A LabelLink. */
  labelLink?: React.ReactNode
}

export function Field({
  label,
  name,
  note,
  labelLink,
  className,
  children,
  ...props
}: FieldProps) {
  const id = useId()
  const { errors, alert, alertId, busy } = useContext(AuthFormContext)
  const error = errors?.[name]
  const inAlert = alert?.fields?.includes(name)

  return (
    <div className="relative mb-(--field-gap) has-[+[role=alert]]:mb-(--button-gap)">
      <label
        htmlFor={id}
        className="mb-1.5 block text-(length:--small-text)/(--small-line) font-medium"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          readOnly={busy}
          aria-invalid={error || inAlert ? true : undefined}
          aria-describedby={
            [
              note && `${id}-note`,
              error && `${id}-error`,
              inAlert && alertId,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className={cn(
            "h-(--control-height) w-full rounded-(--control-radius) bg-card px-4 text-(length:--field-text)/[1.5] tracking-(--entry-tracking) text-foreground outline-hidden transition-shadow placeholder:text-muted-foreground placeholder:opacity-100 read-only:text-muted-foreground hover:inset-ring hover:inset-ring-(--input-hover) focus:inset-ring focus:inset-ring-ring focus:ring-3 focus:ring-ring/35 aria-invalid:inset-ring aria-invalid:inset-ring-destructive aria-invalid:focus:ring-destructive/30 forced-colors:border",
            className
          )}
          {...props}
        />
        {children}
      </div>
      {/* After the field, so that Tab goes straight from field to field. */}
      {labelLink}
      {note && (
        <div
          id={`${id}-note`}
          className="mt-2 text-(length:--small-text)/(--small-line) text-muted-foreground"
        >
          {note}
        </div>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-(length:--small-text)/(--small-line) text-balance text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export function EmailField(props: Partial<FieldProps>) {
  return (
    <Field
      label={authCopy.email.label}
      name="email"
      type="email"
      autoComplete="username"
      autoCapitalize="none"
      spellCheck={false}
      placeholder={authCopy.email.placeholder}
      {...props}
    />
  )
}

export function PasswordField(props: FieldProps) {
  const [shown, setShown] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  // Hidden again when the form is submitted or the page is left.
  useEffect(() => {
    const form = button.current?.form
    const hide = () => setShown(false)
    form?.addEventListener("submit", hide)
    return () => {
      form?.removeEventListener("submit", hide)
      hide()
    }
  }, [])

  const Icon = shown ? EyeSlashIcon : EyeIcon
  return (
    <Field
      type={shown ? "text" : "password"}
      className="pr-11 [&::-ms-reveal]:hidden"
      {...props}
    >
      <button
        ref={button}
        type="button"
        aria-label={authCopy.showPassword}
        aria-pressed={shown}
        onClick={() => setShown(!shown)}
        className="absolute inset-y-0.5 right-0.5 grid w-[calc(var(--control-height)-4px)] cursor-pointer place-items-center rounded-[10px] text-[oklch(0.92_0_0)] outline-none transition-colors hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      >
        <Icon className="size-4.5" />
      </button>
    </Field>
  )
}

/** The message for the whole form. Always present, so it gets announced. */
export function FormAlert({ className }: { className?: string }) {
  const { alert, alertId } = useContext(AuthFormContext)
  return (
    <p
      id={alertId}
      role="alert"
      className={cn(
        "mb-(--button-gap) text-(length:--small-text)/(--small-line) text-balance whitespace-pre-line empty:m-0",
        alert?.tone === "error" && "text-destructive",
        className
      )}
    >
      {alert?.text}
    </p>
  )
}

export function SubmitButton({
  busyLabel,
  tone,
  resting,
  children,
}: {
  busyLabel: string
  tone?: "primary" | "quiet"
  /** Cannot be used for a moment, without anything going on. */
  resting?: boolean
  children: string
}) {
  const { busy } = useContext(AuthFormContext)
  return (
    <>
      <button
        type="submit"
        // Not "disabled": keyboard focus has to stay on the button.
        aria-disabled={busy || resting || undefined}
        onClick={(event) => {
          if (resting) event.preventDefault()
        }}
        className={entryButton({ tone })}
      >
        {busy && (
          <span className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent [animation-duration:0.8s] motion-reduce:[animation-duration:2.4s]" />
        )}
        {busy ? busyLabel : children}
      </button>
      <span role="status" className="sr-only">
        {busy && busyLabel}
      </span>
    </>
  )
}
