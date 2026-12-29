"use client"

import { ActionDialog } from "@/components/app/actionDialog"
import type { Dates } from "@/components/app/dates"
import { FieldGrid, TextField } from "@/components/app/form"

import { activityCopy } from "./activityCopy"

const copy = activityCopy.datesDialog

/** Two days, both included, as "2026-12-29". */
export type DateRange = { from: string; to: string }

export function DatesDialog({
  dates,
  range,
  onPick,
  onClose,
}: {
  dates: Dates
  range?: DateRange
  onPick: (range: DateRange) => void
  onClose: () => void
}) {
  const today = dates.todayForField()
  return (
    <ActionDialog
      title={copy.title}
      button={copy.button}
      busy={copy.button}
      send={async ({ from, to }) => {
        if (!from || !to || from > to) return { problem: copy.order }
        onPick({ from, to })
      }}
      onClose={onClose}
    >
      <FieldGrid className="mt-3.75">
        <TextField
          label={copy.from}
          name="from"
          type="date"
          max={today}
          defaultValue={range?.from ?? dates.todayForField(29)}
        />
        <TextField
          label={copy.to}
          name="to"
          type="date"
          max={today}
          defaultValue={range?.to ?? today}
        />
      </FieldGrid>
    </ActionDialog>
  )
}
