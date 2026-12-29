"use client"

import { useId } from "react"

import { api } from "@/components/app/api"
import {
  FieldGrid,
  Form,
  FormProblem,
  TextField,
  useForm,
} from "@/components/app/form"
import { useFrame } from "@/components/app/frameContext"
import { say } from "@/components/app/messages"
import { formProblem } from "@/components/app/problems"
import { checkUsername } from "@/components/users/checkUsername"
import type { Me } from "@/lib/session"

import { accountCopy } from "./accountCopy"
import { box, BoxHeader, SaveRow } from "./box"

const copy = accountCopy.details

export function DetailsForm() {
  const { me, setMe } = useFrame()
  const noteId = useId()
  const form = useForm({
    check: ({ username }) => checkUsername(username.trim()),
    async send({ username, firstName, lastName }) {
      const result = await api.put<Me>("/api/me", {
        username: username.trim(),
        firstName: firstName.trim() || null,
        lastName: lastName.trim() || null,
      })
      if (!result.ok) return formProblem(result.error)
      setMe(result.data)
      say(copy.done)
    },
  })

  return (
    <Form form={form} className={box}>
      <BoxHeader title={copy.title} lead={copy.lead} />
      <FieldGrid className="mt-3.5">
        <TextField
          label={copy.username}
          name="username"
          defaultValue={me.username}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          className="col-span-full"
        />
        <TextField
          label={copy.email}
          name="email"
          value={me.email}
          locked
          aria-describedby={noteId}
          className="col-span-full"
        />
        <TextField
          label={copy.firstName}
          name="firstName"
          defaultValue={me.firstName ?? ""}
          autoComplete="given-name"
        />
        <TextField
          label={copy.lastName}
          name="lastName"
          defaultValue={me.lastName ?? ""}
          autoComplete="family-name"
        />
      </FieldGrid>
      <FormProblem />
      <SaveRow
        form={form}
        button={copy.button}
        noteId={noteId}
        note={copy.note}
      />
    </Form>
  )
}
