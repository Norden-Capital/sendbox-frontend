"use client"

import { useId, useLayoutEffect, useMemo, useState } from "react"

import { api } from "@/components/app/api"
import { makeDates, useMinute } from "@/components/app/dates"
import {
  FieldGrid,
  Form,
  FormProblem,
  Segments,
  SelectField,
  useForm,
} from "@/components/app/form"
import { type Theme, useFrame } from "@/components/app/frameContext"
import { say } from "@/components/app/messages"
import { formProblem } from "@/components/app/problems"
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/icons/iconsax"
import type { Me } from "@/lib/session"

import { accountCopy } from "./accountCopy"
import { box, BoxHeader, SaveRow } from "./box"
import { timeZones } from "./timeZones"

const copy = accountCopy.preferences

type Preferences = Me["preferences"]

const themes: { value: Theme; text: string; icon: typeof SunIcon }[] = [
  { value: "LIGHT", text: copy.themes.LIGHT, icon: SunIcon },
  { value: "DARK", text: copy.themes.DARK, icon: MoonIcon },
  { value: "SYSTEM", text: copy.themes.SYSTEM, icon: MonitorIcon },
]

const dateFormats: Preferences["dateFormat"][] = [
  "YYYY-MM-DD",
  "DD/MM/YYYY",
  "MM/DD/YYYY",
]

/** Shows every choice at once. Saving keeps it, for every device. */
export function PreferencesForm() {
  const { me, setMe, tryTheme } = useFrame()
  const [picked, setPicked] = useState(me.preferences)
  const themeId = useId()
  const minute = useMinute()
  const dates = makeDates(picked, minute)
  const today = dates.todayForField()
  const now = dates.now()

  // Only in the browser, whose list may differ from the server's.
  const openedAt = useOpenedAt(minute)
  const saved = me.preferences.timeZone
  const zones = useMemo(
    () => (openedAt === null ? [] : timeZones(openedAt, saved)),
    [openedAt, saved]
  )

  // A theme that was only tried on leaves with the page.
  useLayoutEffect(() => () => tryTheme(undefined), [tryTheme])

  const form = useForm({
    async send() {
      const result = await api.put<Preferences>("/api/me/preferences", picked)
      if (!result.ok) return formProblem(result.error)
      setMe((me) => ({ ...me, preferences: result.data }))
      say(copy.done)
    },
  })

  return (
    <Form form={form} className={box}>
      <BoxHeader title={copy.title} lead={copy.lead} />
      <FieldGrid className="mt-3.5 narrow:grid-cols-[minmax(0,1fr)]">
        <div className="col-span-full grid gap-1.25">
          <span
            id={themeId}
            className="text-[12.5px]/4.25 font-medium text-ink"
          >
            {copy.theme}
          </span>
          <Segments
            labelledBy={themeId}
            options={themes}
            value={picked.theme}
            onPick={(theme) => {
              setPicked({ ...picked, theme })
              tryTheme(theme)
            }}
          />
        </div>
        <SelectField
          label={copy.dateFormat}
          name="dateFormat"
          value={picked.dateFormat}
          onChange={({ target }) =>
            setPicked({
              ...picked,
              dateFormat: target.value as Preferences["dateFormat"],
            })
          }
        >
          {dateFormats.map((dateFormat) => (
            <option key={dateFormat} value={dateFormat}>
              {today
                ? makeDates({ ...picked, dateFormat }, minute).fromField(today)
                : dateFormat}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={copy.timeZone}
          name="timeZone"
          value={picked.timeZone ?? ""}
          onChange={({ target }) =>
            setPicked({ ...picked, timeZone: target.value || null })
          }
        >
          <option value="">{copy.sameAsDevice}</option>
          {zones.map(({ part, zones }) => (
            <optgroup key={part} label={part}>
              {zones.map(({ id, text }) => (
                <option key={id} value={id}>
                  {text}
                </option>
              ))}
            </optgroup>
          ))}
        </SelectField>
      </FieldGrid>
      <FormProblem />
      <SaveRow
        form={form}
        button={copy.button}
        note={now && copy.now(now)}
      />
    </Form>
  )
}

/** The first moment that is known, and then always the same one. */
function useOpenedAt(minute: number | null) {
  const [openedAt, setOpenedAt] = useState<number | null>(null)
  if (openedAt === null && minute !== null) setOpenedAt(minute * 60_000)
  return openedAt
}
