"use client"

import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react"

import {
  ArrowDown02Icon,
  EyeIcon,
  EyeSlashIcon,
  LockIcon,
  Warning2Icon,
} from "@/components/icons/iconsax"
import { IconButton } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { appCopy } from "./appCopy"

/** Values and field codes go by the API's names for the fields. */
export type FormValues = Record<string, string>
export type FieldErrors = Record<string, string>
/** What went wrong. Nothing at all means that it worked. */
export type FormAnswer = { errors?: FieldErrors; problem?: string } | void

type FormState = {
  errors?: FieldErrors
  problem?: string
  busy?: boolean
  /** Something was typed or picked since it was last saved. */
  changed?: boolean
}

/** Checks a form, sends it, and shows what is wrong with it. */
export function useForm({
  check,
  send,
  empties,
}: {
  check?: (values: FormValues) => FieldErrors
  send: (values: FormValues) => Promise<FormAnswer>
  /** Nothing stays in the fields once it worked. */
  empties?: boolean
}) {
  const ref = useRef<HTMLFormElement>(null)
  const [state, setState] = useState<FormState>({})
  /** The attempt we are waiting for. None once the page is left. */
  const attempt = useRef<symbol>(undefined)

  // The router keeps the pages it hides. Leave nothing typed there.
  useLayoutEffect(() => {
    const form = ref.current
    return () => {
      attempt.current = undefined
      form?.reset()
      setState({})
    }
  }, [])

  async function submit() {
    const form = ref.current
    if (!form || attempt.current) return
    const values: FormValues = {}
    new FormData(form).forEach((value, name) => (values[name] = String(value)))

    const errors = check?.(values) ?? {}
    if (Object.keys(errors).length) return show({ errors })

    const mine = (attempt.current = Symbol())
    setState({ busy: true, changed: true })
    const answer = await send(values)
    if (mine !== attempt.current) return
    attempt.current = undefined
    if (answer) return show(answer)
    if (empties) form.reset()
    setState({})
  }

  function show({ errors, problem }: { errors?: FieldErrors; problem?: string }) {
    setState({ errors, problem, changed: true })
    const [first] = Object.keys(errors ?? {})
    const field = first && ref.current?.elements.namedItem(first)
    if (!(field instanceof HTMLElement)) return
    field.focus()
    if (field instanceof HTMLInputElement) field.select()
  }

  /** A field's message leaves as soon as its text changes. */
  function onInput(event: React.InputEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement
    setState(({ errors, ...rest }) => ({
      ...rest,
      changed: true,
      errors:
        errors &&
        Object.fromEntries(Object.entries(errors).filter(([key]) => key !== name)),
    }))
  }

  return {
    ...state,
    props: {
      ref,
      noValidate: true,
      "aria-busy": state.busy,
      onInput,
      onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void submit()
      },
      // Only used when someone submits before the page is ready. Without it the
      // browser would send the form itself, with its values in the address.
      action: () => void submit(),
    },
  }
}

export type FormHandle = ReturnType<typeof useForm>

const FormContext = createContext<FormState>({})

export function Form({
  form,
  className,
  children,
}: {
  form: FormHandle
  className?: string
  children: React.ReactNode
}) {
  return (
    <form {...form.props} className={className}>
      <FormContext value={form}>{children}</FormContext>
    </form>
  )
}

/** Fields side by side, below each other on a phone. */
export function FieldGrid(props: {
  className?: string
  children: React.ReactNode
}) {
  const { className, children } = props
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 phone:grid-cols-[minmax(0,1fr)]",
        className
      )}
    >
      {children}
    </div>
  )
}

type FieldProps = { label: string; name: string; className?: string }

/** The label above a field, and what is wrong with it below. */
function FieldFrame({
  id,
  label,
  name,
  className,
  children,
}: FieldProps & { id: string; children: React.ReactNode }) {
  const code = useContext(FormContext).errors?.[name]
  return (
    <div className={cn("grid min-w-0 content-start gap-1.25", className)}>
      <label htmlFor={id} className="text-[12.5px]/4.25 font-medium text-ink">
        {label}
      </label>
      <div className="relative flex items-center">{children}</div>
      {code && (
        <p id={`${id}-wrong`} className="text-[12.5px]/4.25 text-red">
          {appCopy.fields[name][code]}
        </p>
      )}
    </div>
  )
}

/** The look of every field and select. */
export const control =
  "h-8.75 w-full appearance-none rounded-[10px] border bg-card px-2.75 text-[13.5px] text-ink shadow-card outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground placeholder:opacity-100 hover:border-line-strong focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 aria-invalid:border-red aria-invalid:focus-visible:ring-red/22 phone:h-11.5 phone:rounded-[13px] phone:text-base"

/** Room for a small picture at the end of a field. */
const withTail = "pr-8.5"
const tail = "pointer-events-none absolute right-2.5 size-3.75"

export function TextField({
  label,
  name,
  className,
  locked,
  inputClassName,
  children,
  ...props
}: FieldProps &
  React.ComponentProps<"input"> & {
    /** Can be read and copied, but never changed. */
    locked?: boolean
    inputClassName?: string
  }) {
  const id = useId()
  const { errors, busy } = useContext(FormContext)
  const wrong = Boolean(errors?.[name])
  return (
    <FieldFrame id={id} label={label} name={name} className={className}>
      <input
        id={id}
        name={name}
        readOnly={locked || busy}
        aria-invalid={wrong || undefined}
        aria-errormessage={wrong ? `${id}-wrong` : undefined}
        className={cn(
          control,
          locked && [withTail, "bg-transparent text-muted-foreground shadow-none"],
          inputClassName
        )}
        {...props}
      />
      {locked && <LockIcon className={tail} />}
      {children}
    </FieldFrame>
  )
}

export function PasswordField(props: FieldProps & React.ComponentProps<"input">) {
  const [shown, setShown] = useState(false)

  // Hidden again when the page is left.
  useLayoutEffect(() => () => setShown(false), [])

  const Icon = shown ? EyeSlashIcon : EyeIcon
  return (
    <TextField
      type={shown ? "text" : "password"}
      inputClassName="pr-8.5 phone:pr-12 [&::-ms-reveal]:hidden"
      {...props}
    >
      <IconButton
        label={appCopy.showPassword}
        aria-pressed={shown}
        onClick={() => setShown(!shown)}
        className="absolute right-0.5"
      >
        <Icon />
      </IconButton>
    </TextField>
  )
}

/** The browser's own list, which phones do best, with our arrow. */
export function Select({
  className,
  boxClassName,
  ...props
}: React.ComponentProps<"select"> & { boxClassName?: string }) {
  return (
    <span className={cn("relative flex w-full items-center", boxClassName)}>
      <select
        className={cn(
          control,
          withTail,
          "cursor-pointer [&_:is(option,optgroup)]:bg-popover",
          className
        )}
        {...props}
      />
      <ArrowDown02Icon className={tail} />
    </span>
  )
}

export function SelectField({
  label,
  name,
  className,
  ...props
}: FieldProps & React.ComponentProps<"select">) {
  const id = useId()
  const wrong = Boolean(useContext(FormContext).errors?.[name])
  return (
    <FieldFrame id={id} label={label} name={name} className={className}>
      <Select
        id={id}
        name={name}
        aria-invalid={wrong || undefined}
        aria-errormessage={wrong ? `${id}-wrong` : undefined}
        {...props}
      />
    </FieldFrame>
  )
}

/** One choice out of a few, side by side. */
export function Segments<T extends string>({
  label,
  labelledBy,
  name,
  options,
  value,
  onPick,
  className,
}: {
  label?: string
  labelledBy?: string
  name?: string
  options: {
    value: T
    text: string
    icon?: React.ComponentType<{ className?: string }>
  }[]
  value: T
  onPick: (value: T) => void
  className?: string
}) {
  // Each page has its own group: the router keeps hidden pages in the document.
  const group = useId()
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-labelledby={labelledBy}
      className={cn(
        "grid auto-cols-fr grid-flow-col rounded-[11px] bg-track p-0.75 phone:rounded-[13px]",
        className
      )}
    >
      {options.map(({ value: option, text, icon: Icon }) => (
        <label
          key={option}
          className="relative flex h-7.5 cursor-pointer items-center justify-center gap-1.75 rounded-[8.5px] border border-transparent px-3.25 text-[13px] font-medium outline-offset-1 outline-ring has-checked:raised has-checked:text-ink has-checked:shadow-raised has-focus-visible:outline-2 phone:h-10 phone:rounded-[10px] phone:px-1 phone:text-sm"
        >
          <input
            type="radio"
            name={name ?? group}
            value={option}
            checked={option === value}
            onChange={() => onPick(option)}
            className="absolute inset-0 cursor-pointer appearance-none outline-none"
          />
          {Icon && <Icon className="size-4" />}
          {text}
        </label>
      ))}
    </div>
  )
}

/** For what isn't wrong with one field. Always there, so that it gets announced. */
export function FormProblem() {
  const { problem } = useContext(FormContext)
  return (
    <div role="alert">
      {problem && (
        <p className="mt-3.5 flex gap-2 text-[13px]/4.75 text-red">
          <Warning2Icon className="mt-px size-4.25 shrink-0" />
          {problem}
        </p>
      )}
    </div>
  )
}
