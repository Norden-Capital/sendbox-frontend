"use client"

import { useId } from "react"

import { api } from "@/components/app/api"
import {
  FieldGrid,
  type FieldErrors,
  Form,
  FormProblem,
  type FormValues,
  PasswordField,
  useForm,
} from "@/components/app/form"
import { useFrame } from "@/components/app/frameContext"
import { say } from "@/components/app/messages"
import { formProblem } from "@/components/app/problems"
import { longEnough, passwordRule } from "@/components/auth/accountRules"

import { accountCopy } from "./accountCopy"
import { box, BoxHeader, SaveRow } from "./box"

const copy = accountCopy.password

export function PasswordForm({ onChanged }: { onChanged: () => void }) {
  const { me } = useFrame()
  const ruleId = useId()
  const form = useForm({
    check: (values) => checkPasswords(values, [me.username, me.email]),
    async send({ currentPassword, newPassword }) {
      const result = await api.post("/api/me/password", {
        currentPassword,
        newPassword,
      })
      if (!result.ok) return formProblem(result.error)
      onChanged()
      say(copy.done)
    },
    empties: true,
  })

  return (
    <Form form={form} className={box}>
      <BoxHeader title={copy.title} lead={copy.lead} />
      {/* Tells password managers whose password this is. */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={me.username}
        readOnly
        hidden
      />
      <FieldGrid className="mt-3.5">
        <PasswordField
          label={copy.current}
          name="currentPassword"
          autoComplete="current-password"
          placeholder={copy.currentPlaceholder}
          className="col-span-full"
        />
        <PasswordField
          label={copy.next}
          name="newPassword"
          autoComplete="new-password"
          placeholder={copy.nextPlaceholder}
          aria-describedby={ruleId}
        />
        <PasswordField
          label={copy.repeat}
          name="repeat"
          autoComplete="new-password"
          placeholder={copy.repeatPlaceholder}
        />
      </FieldGrid>
      <FormProblem />
      <SaveRow
        form={form}
        button={copy.button}
        noteId={ruleId}
        note={copy.rule}
      />
    </Form>
  )
}

/** The API's codes, for everything that can be seen without it. */
function checkPasswords(
  { currentPassword, newPassword, repeat }: FormValues,
  names: string[]
) {
  const errors: FieldErrors = {}
  const isName = names.some(
    (name) => name.toLowerCase() === newPassword.toLowerCase()
  )
  if (!currentPassword) errors.currentPassword = "REQUIRED"
  if (isName) errors.newPassword = "SAME_AS_ACCOUNT"
  else if (!longEnough(newPassword)) errors.newPassword = "TOO_SHORT"
  else if (newPassword.length > passwordRule.max) errors.newPassword = "TOO_LONG"
  if (repeat !== newPassword) errors.repeat = "MISMATCH"
  return errors
}
