"use client"

import { useLayoutEffect, useState } from "react"

import { useFrame } from "@/components/app/frameContext"
import { PageTitle, Screen } from "@/components/app/screen"
import { useApi } from "@/components/app/useApi"
import { ProfileCircleIcon, ShieldTickIcon } from "@/components/icons/iconsax"
import { Button } from "@/components/ui/button"
import type { Device } from "@/lib/people"

import { accountCopy as copy } from "./accountCopy"
import { DetailsForm } from "./detailsForm"
import { MyDevices } from "./myDevices"
import { PasswordForm } from "./passwordForm"
import { PreferencesForm } from "./preferencesForm"
import { SignInHistory } from "./signInHistory"

const path = [{ icon: ProfileCircleIcon, text: copy.title }]

const column = "grid min-w-0 gap-3.5"

export function AccountPage() {
  const { openInfo } = useFrame()
  const devices = useApi<Device[]>("/api/me/devices")

  // The router keeps the pages it hides. Choices that weren't saved leave with them.
  const [visit, setVisit] = useState(0)
  useLayoutEffect(() => () => setVisit((n) => n + 1), [])

  return (
    <Screen path={path} info={<SignInHistory />} infoName={copy.history.title}>
      <PageTitle title={copy.title} lead={copy.lead}>
        <Button
          size="title"
          onClick={openInfo}
          className="hidden phone:inline-flex"
        >
          <ShieldTickIcon />
          {copy.history.title}
        </Button>
      </PageTitle>
      <div className="no-scrollbar -mx-6.5 mt-4 grid min-h-0 flex-1 grid-cols-2 items-start gap-3.5 overflow-y-auto px-6.5 pb-6 max-[900px]:grid-cols-[minmax(0,1fr)] phone:mx-0 phone:overflow-visible phone:px-0">
        <div className={column}>
          <DetailsForm />
          <PreferencesForm key={visit} />
        </div>
        <div className={column}>
          <PasswordForm
            onChanged={() =>
              devices.change((all) => all.filter(({ current }) => current))
            }
          />
          <MyDevices devices={devices} />
        </div>
      </div>
    </Screen>
  )
}
