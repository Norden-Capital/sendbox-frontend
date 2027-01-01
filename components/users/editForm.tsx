"use client"

import { useRouter } from "next/navigation"
import { useId, useRef, useState } from "react"

import { api } from "@/components/app/api"
import { appCopy } from "@/components/app/appCopy"
import { useFrame } from "@/components/app/frameContext"
import { sayProblem } from "@/components/app/messages"
import { formProblem } from "@/components/app/problems"
import { usernameRule } from "@/components/auth/accountRules"
import type { User, UserDetails } from "@/lib/people"

import { checkUsername } from "./checkUsername"
import { usersCopy } from "./usersCopy"

const copy = usersCopy.edit

/** The dark button at the bottom of a back */
export const backStrong =
  "flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-(--card-strong) text-[13.5px]/4.5 text-(--card-on-strong) outline-offset-2 outline-(--card-ink) not-aria-disabled:hover:bg-(--card-strong-hover) focus-visible:outline-2 aria-disabled:cursor-progress aria-disabled:opacity-60"

const fields = [
  { name: "username", longest: usernameRule.max },
  { name: "firstName", longest: 100 },
  { name: "lastName", longest: 100 },
] as const

/** On the back of a badge. What is typed stays when it can't be saved. */
export function EditForm({
  user,
  onSaved,
  onStop,
}: {
  user: User
  onSaved: (user: User) => void
  onStop: () => void
}) {
  const router = useRouter()
  const { me } = useFrame()
  const id = useId()
  const form = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState({
    username: user.username,
    firstName: user.firstName ?? "",
    lastName: user.lastName ?? "",
  })
  /** Field codes, as in appCopy.ts */
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  function show(errors: Record<string, string>) {
    setErrors(errors)
    const first = form.current?.elements.namedItem(Object.keys(errors)[0])
    if (first instanceof HTMLInputElement) first.focus()
  }

  async function save() {
    if (saving) return
    const username = values.username.trim()
    const wrong = checkUsername(username)
    if (wrong.username) return show(wrong)
    setSaving(true)
    setErrors({})
    const saved = await api.put<UserDetails>(`/api/users/${user.id}`, {
      username,
      firstName: values.firstName.trim() || null,
      lastName: values.lastName.trim() || null,
    })
    setSaving(false)
    if (!saved.ok) {
      const { errors, problem } = formProblem(saved.error)
      if (problem) sayProblem(problem)
      return errors && show(errors)
    }
    const { username: now, firstName, lastName } = saved.data
    onSaved({ ...user, username: now, firstName, lastName })
    // Their own name is in the header too.
    if (user.id === me.id) router.refresh()
  }

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void save()
      }}
      className="flex flex-1 flex-col"
    >
      {fields.map(({ name, longest }) => {
        const wrong = appCopy.fields[name][errors[name]]
        return (
          <div key={name} className="mb-2 shrink-0">
            <label htmlFor={`${id}-${name}`} className="block text-[12.5px]/4">
              {copy[name]}
            </label>
            <input
              id={`${id}-${name}`}
              name={name}
              value={values[name]}
              maxLength={longest}
              readOnly={saving}
              autoComplete="off"
              autoCapitalize={name === "username" ? "none" : undefined}
              spellCheck={false}
              aria-invalid={wrong ? true : undefined}
              aria-describedby={wrong && `${id}-${name}-wrong`}
              onChange={(event) => {
                setValues({ ...values, [name]: event.target.value })
                setErrors({ ...errors, [name]: "" })
              }}
              className="mt-0.75 h-8.5 w-full rounded-[10px] bg-(--card-field) px-2.5 text-sm text-(--card-ink) inset-ring inset-ring-(--card-field-line) outline-(--card-ink) focus:outline-2 aria-invalid:inset-ring-2 aria-invalid:inset-ring-(--card-wrong-line)"
            />
            {wrong && (
              <p
                id={`${id}-${name}-wrong`}
                role="alert"
                className="mt-1 text-[12.5px]/4 text-(--card-wrong)"
              >
                {wrong}
              </p>
            )}
          </div>
        )
      })}
      <div className="mt-auto grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (!saving) onStop()
          }}
          className="h-10 cursor-pointer rounded-xl bg-(--card-button) text-[13.5px]/4.5 text-(--card-ink) outline-offset-2 outline-(--card-ink) hover:bg-(--card-button-hover) focus-visible:outline-2"
        >
          {copy.cancel}
        </button>
        <button
          type="submit"
          aria-disabled={saving || undefined}
          className={backStrong}
        >
          {saving ? copy.saving : copy.save}
        </button>
      </div>
    </form>
  )
}
