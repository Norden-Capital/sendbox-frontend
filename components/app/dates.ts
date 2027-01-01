"use client"

import { useMemo, useSyncExternalStore } from "react"

import type { Me } from "@/lib/session"

import { useFrame } from "./frameContext"

type Preferences = Pick<Me["preferences"], "dateFormat" | "timeZone">
type Parts = Record<"year" | "month" | "day" | "hour" | "minute" | "second", string>

const DAY_MS = 86_400_000

/** Dates and times the way this person chose, with today and yesterday by name. */
export function useDates() {
  const { preferences } = useFrame().me
  const { dateFormat, timeZone } = preferences
  const minute = useMinute()
  return useMemo(
    () => makeDates({ dateFormat, timeZone }, minute),
    [dateFormat, timeZone, minute]
  )
}

export type Dates = ReturnType<typeof makeDates>

/** @param minute minutes since 1970, or null while that isn't known yet */
export function makeDates(
  { dateFormat, timeZone }: Preferences,
  minute: number | null
) {
  const format = formatter(timeZone)
  const read = (time: string | number) =>
    Object.fromEntries(
      format.formatToParts(new Date(time)).map(({ type, value }) => [type, value])
    ) as Parts
  const dayNumber = ({ year, month, day }: Parts) =>
    Date.UTC(+year, +month - 1, +day) / DAY_MS
  const today = minute === null ? undefined : dayNumber(read(minute * 60_000))

  const plainDay = (parts: Parts) =>
    dateFormat
      .replace("YYYY", parts.year)
      .replace("MM", parts.month)
      .replace("DD", parts.day)
  const namedDay = (parts: Parts) => {
    const ago = today === undefined ? undefined : today - dayNumber(parts)
    return ago === 0 ? "Today" : ago === 1 ? "Yesterday" : plainDay(parts)
  }

  return {
    /** "Today", "2026-12-14" */
    day: (time: string) => namedDay(read(time)),
    /** "Today, 09:41" */
    dayAndTime(time: string) {
      const parts = read(time)
      return `${namedDay(parts)}, ${parts.hour}:${parts.minute}`
    },
    /** "Today, 09:41", but only "2026-12-14" for a day that has no name */
    dayAndLateTime(time: string) {
      const parts = read(time)
      const day = namedDay(parts)
      return day === plainDay(parts) ? day : `${day}, ${parts.hour}:${parts.minute}`
    },
    /** "09:41" */
    time(time: string) {
      const { hour, minute } = read(time)
      return `${hour}:${minute}`
    },
    /** "2026-12-29, 09:41:07", never by name */
    exact(time: string) {
      const parts = read(time)
      return `${plainDay(parts)}, ${parts.hour}:${parts.minute}:${parts.second}`
    },
    /** How many nights until then: 0 for later today. */
    daysUntil: (time: string) =>
      today === undefined ? 0 : dayNumber(read(time)) - today,
    /** Whole minutes, both times rounded down: a fresh one-hour link says 60, not 61. */
    minutesUntil: (time: string) =>
      Math.floor(Date.parse(time) / 60_000) - (minute ?? 0),
    /** "2026-12-29, 09:41" for this very moment, once it is known */
    now() {
      if (minute === null) return undefined
      const parts = read(minute * 60_000)
      return `${plainDay(parts)}, ${parts.hour}:${parts.minute}`
    },
    /** A day such as "2026-12-29", the way a date field has it, in the chosen format. */
    fromField(value: string) {
      const [year, month, day] = value.split("-")
      return plainDay({ year, month, day } as Parts)
    },
    /** Today as a date field has it, or some days earlier. */
    todayForField: (daysAgo = 0) =>
      today === undefined
        ? undefined
        : new Date((today - daysAgo) * DAY_MS).toISOString().slice(0, 10),
    /** The moment a day starts here, for the API. */
    startOf: (value: string, daysLater = 0) =>
      startOf(
        new Date(Date.parse(value) + daysLater * DAY_MS).toISOString().slice(0, 10),
        read
      ),
  }
}

/** For the middle of a sentence. */
export const lowerFirst = (text: string) => text[0].toLowerCase() + text.slice(1)

function startOf(day: string, read: (time: number) => Parts) {
  const wanted = Date.parse(`${day}T00:00:00Z`)
  // How far this zone's clock is from UTC at that moment. Asked twice, because
  // the first answer can be from before a change to summer or winter time.
  const offset = (time: number) => {
    const { year, month, day, hour, minute, second } = read(time)
    return Date.UTC(+year, +month - 1, +day, +hour, +minute, +second) - time
  }
  const first = wanted - offset(wanted)
  return new Date(wanted - offset(first)).toISOString()
}

function formatter(timeZone: string | null) {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }
  try {
    return new Intl.DateTimeFormat("en", {
      ...options,
      timeZone: timeZone ?? undefined,
    })
  } catch {
    // A zone this browser has never heard of: better the device's own time.
    return new Intl.DateTimeFormat("en", options)
  }
}

function everyMoment(update: () => void) {
  const timer = setInterval(update, 5_000)
  return () => clearInterval(timer)
}

/** Null on the server, whose clock and time zone say nothing about the visitor's. */
export function useMinute() {
  return useSyncExternalStore(
    everyMoment,
    () => Math.floor(Date.now() / 60_000),
    () => null
  )
}
