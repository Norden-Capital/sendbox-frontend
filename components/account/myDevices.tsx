"use client"

import { useState } from "react"

import { ActionDialog } from "@/components/app/actionDialog"
import { api } from "@/components/app/api"
import { Failed } from "@/components/app/blank"
import { lowerFirst, useDates } from "@/components/app/dates"
import { keepFocus } from "@/components/app/focus"
import { WaitingItem } from "@/components/app/list"
import { Note } from "@/components/app/marks"
import { say, sayProblem } from "@/components/app/messages"
import { formProblem, problemText } from "@/components/app/problems"
import type { useApi } from "@/components/app/useApi"
import { MobileIcon, MonitorIcon } from "@/components/icons/iconsax"
import { Button } from "@/components/ui/button"
import type { Device } from "@/lib/people"
import { cn } from "@/lib/utils"

import { accountCopy } from "./accountCopy"
import { box, BoxHeader } from "./box"
import { deviceName, isMobile, TextWithIp } from "./device"

const copy = accountCopy.devices

const row = "flex min-h-13.5 items-center gap-2.75 border-t py-2 first:border-t-0"

export function MyDevices({
  devices,
}: {
  devices: ReturnType<typeof useApi<Device[]>>
}) {
  const dates = useDates()
  const [signingOut, setSigningOut] = useState<string>()
  const [asking, setAsking] = useState(false)
  const others = devices.data?.filter(({ current }) => !current) ?? []
  const thisOneFirst = devices.data?.toSorted(
    (a, b) => Number(b.current) - Number(a.current)
  )

  // No question first: that device only has to sign in again.
  async function signOut({ id, userAgent }: Device) {
    setSigningOut(id)
    const result = await api.delete(`/api/me/devices/${id}`)
    setSigningOut(undefined)
    if (!result.ok && result.error.code !== "NOT_FOUND") {
      return sayProblem(problemText(result.error))
    }
    devices.change((all) => all.filter((device) => device.id !== id))
    keepFocus()
    say(copy.done(deviceName(userAgent)))
  }

  async function signOutOthers() {
    const result = await api.delete("/api/me/devices")
    if (!result.ok) return formProblem(result.error)
    devices.change((all) => all.filter(({ current }) => current))
    say(accountCopy.othersDialog.done)
  }

  return (
    <section className={box}>
      <BoxHeader title={copy.title} lead={copy.lead}>
        {others.length > 0 && (
          <Button size="small" onClick={() => setAsking(true)}>
            {copy.others}
          </Button>
        )}
      </BoxHeader>
      {devices.error ? (
        <Failed title={copy.failed} small onRetry={devices.reload} />
      ) : (
        <ul className="mt-1.75 -mb-2">
          {thisOneFirst?.map((device) => {
            const { id, current, ip, userAgent } = device
            const name = deviceName(userAgent)
            const Icon = isMobile(userAgent) ? MobileIcon : MonitorIcon
            return (
              <li key={id} className={row}>
                <span className="raised grid size-8 shrink-0 place-items-center rounded-[9px] border text-ink">
                  <Icon className="size-4.25" />
                </span>
                <div className="min-w-0 flex-1">
                  <b className="font-[550] text-ink">{name}</b>
                  {current && <Note>{copy.here}</Note>}
                  <small className="block text-[12px]/4.25 wrap-anywhere text-muted-foreground tabular-nums phone:text-[13px]/4.5">
                    <TextWithIp
                      ip={ip}
                      text={
                        current
                          ? copy.signedIn(lowerFirst(dates.day(device.signedInAt)))
                          : copy.lastUsed(
                              lowerFirst(dates.dayAndTime(device.lastUsedAt))
                            )
                      }
                    />
                  </small>
                </div>
                {!current && (
                  <Button
                    size="small"
                    aria-label={copy.signOutOf(name)}
                    busy={signingOut === id && copy.signingOut}
                    onClick={() => signOut(device)}
                  >
                    {copy.signOut}
                  </Button>
                )}
              </li>
            )
          }) ??
            [0, 1, 2].map((index) => (
              <WaitingItem
                key={index}
                index={index}
                className={cn(row, "gap-3")}
              />
            ))}
          {devices.data && others.length === 0 && (
            <li className={cn(row, "text-[12.5px]/4.75 text-muted-foreground")}>
              {copy.onlyHere}
            </li>
          )}
        </ul>
      )}
      {asking && (
        <ActionDialog
          title={accountCopy.othersDialog.title}
          text={accountCopy.othersDialog.text(others.length)}
          button={accountCopy.othersDialog.button}
          busy={accountCopy.othersDialog.busy}
          send={signOutOthers}
          onClose={() => setAsking(false)}
        />
      )}
    </section>
  )
}
