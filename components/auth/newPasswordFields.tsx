"use client"

import { useLayoutEffect, useState } from "react"

import { TickCircleIcon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import { longEnough, passwordRule } from "./accountRules"
import { authCopy } from "./authCopy"
import { field, type FieldErrors, PasswordField } from "./authForm"

const copy = authCopy.newPassword

export type NewPasswordValues = { password: string; repeat: string }

/** `names`: the account's username and email, as far as they are known. */
export function checkNewPassword(
  form: HTMLFormElement,
  names: string[]
): FieldErrors {
  const password = field(form, "new-password").value
  const same = (name: string) => name.toLowerCase() === password.toLowerCase()
  if (password && names.some(same)) {
    return { "new-password": copy.sameAsAccount }
  }
  if (!longEnough(password)) return { "new-password": copy.short }
  if (password.length > passwordRule.max) return { "new-password": copy.long }
  if (password !== field(form, "repeat-password").value) {
    return { "repeat-password": copy.mismatch }
  }
  return {}
}

/** A new password with its rule, and the same password again. */
export function NewPasswordFields({
  labels,
  values,
}: {
  labels: { password: string; passwordPlaceholder: string; repeat: string }
  values?: NewPasswordValues
}) {
  const password = values?.password ?? ""
  const [met, setMet] = useState(longEnough(password))

  // The form empties itself when the page is left; the rule follows.
  useLayoutEffect(() => () => setMet(longEnough(password)), [password])

  return (
    <>
      <PasswordField
        label={labels.password}
        name="new-password"
        autoComplete="new-password"
        placeholder={labels.passwordPlaceholder}
        defaultValue={password}
        onInput={(event) => setMet(longEnough(event.currentTarget.value))}
        note={
          <p
            className={cn(
              "flex items-center gap-2 transition-colors",
              met && "text-foreground"
            )}
          >
            <span className="grid size-4 place-items-center">
              {met ? (
                <TickCircleIcon className="size-4" />
              ) : (
                <span className="size-3 rounded-full border-[1.5px] border-current" />
              )}
            </span>
            <span>
              {copy.rule}
              <span role="status" className="sr-only">
                {met && copy.ruleDone}
              </span>
            </span>
          </p>
        }
      />
      <PasswordField
        label={labels.repeat}
        name="repeat-password"
        autoComplete="new-password"
        placeholder={copy.repeatPlaceholder}
        defaultValue={values?.repeat}
      />
    </>
  )
}
