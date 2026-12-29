"use client"

import { useState } from "react"

import { Failed } from "@/components/app/blank"
import { useDates } from "@/components/app/dates"
import { InfoText } from "@/components/app/infoPanel"
import { Pager, WaitingItem } from "@/components/app/list"
import { useApi } from "@/components/app/useApi"
import { CloseCircleIcon, TickCircleIcon } from "@/components/icons/iconsax"
import type { Page, SignIn } from "@/lib/people"
import { cn } from "@/lib/utils"

import { accountCopy } from "./accountCopy"
import { deviceName, TextWithIp } from "./device"

const copy = accountCopy.history
const PAGE_SIZE = 9

const row = "flex min-h-14.25 gap-2.75 border-t py-2.25 first:border-t-0"

/** What the info panel says on My account. */
export function SignInHistory() {
  const dates = useDates()
  const [page, setPage] = useState(0)
  const { data, error, waiting, reload } = useApi<Page<SignIn>>(
    `/api/me/sign-ins?page=${page}&size=${PAGE_SIZE}`
  )

  if (error) return <Failed title={copy.failed} small onRetry={reload} />
  return (
    <>
      <div className="grid gap-3 px-5 py-3.5">
        <InfoText>{copy.lead}</InfoText>
        <ul
          aria-busy={waiting}
          className={cn("-mt-1.5 transition-opacity", data && waiting && "opacity-55")}
        >
          {data?.items.map(({ at, success, ip, userAgent }, index) => {
            const Icon = success ? TickCircleIcon : CloseCircleIcon
            return (
              <li key={`${at} ${index}`} className={row}>
                <Icon
                  className={cn(
                    "mt-px size-4.5 shrink-0",
                    success ? "text-green" : "text-red"
                  )}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
                    <b
                      className={cn(
                        "font-[550]",
                        success ? "text-ink" : "text-red"
                      )}
                    >
                      {success ? copy.signedIn : copy.failedTry}
                    </b>
                    <small className="text-[12px]/4.25 text-muted-foreground tabular-nums phone:text-[13px]/4.5">
                      {dates.dayAndTime(at)}
                    </small>
                  </div>
                  <small className="block text-[12px]/4.25 wrap-anywhere text-muted-foreground tabular-nums phone:text-[13px]/4.5">
                    <TextWithIp text={deviceName(userAgent)} ip={ip} />
                  </small>
                </div>
              </li>
            )
          }) ??
            [0, 1, 2, 3, 4, 5].map((index) => (
              <WaitingItem key={index} index={index} className={row} />
            ))}
        </ul>
      </div>
      {data && data.total > 0 && (
        <Pager
          page={data.page}
          size={PAGE_SIZE}
          total={data.total}
          onPage={setPage}
          className="mt-auto px-5"
        />
      )}
    </>
  )
}
