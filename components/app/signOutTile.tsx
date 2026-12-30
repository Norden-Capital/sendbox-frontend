"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"
import { useState } from "react"

import { signOut } from "@/components/auth/signOut"
import { workSaved } from "@/components/editor/openWork"
import { LogoutIcon } from "@/components/icons/iconsax"

import { appCopy } from "./appCopy"
import { DialogBox, dialogButton } from "./dialog"
import { sayProblem } from "./messages"
import { problemText } from "./problems"
import { themeSaved } from "./theme"
import { Tile } from "./tile"

const copy = appCopy.signOut

/** Asks first. */
export function SignOutTile() {
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)

  async function leave() {
    if (leaving) return
    setLeaving(true)
    await Promise.all([themeSaved(), workSaved()])
    const error = await signOut()
    // A full load: nothing from this account stays in memory.
    if (!error) return location.replace("/login")
    setLeaving(false)
    setOpen(false)
    sayProblem(problemText(error))
  }

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(open) => {
        if (!leaving) setOpen(open)
      }}
    >
      <Tile
        name={copy.label}
        Icon={LogoutIcon}
        render={<AlertDialog.Trigger />}
      />
      <DialogBox
        title={copy.title}
        text={copy.text}
        cancel={copy.cancel}
        busy={leaving}
      >
        <button
          type="button"
          aria-disabled={leaving || undefined}
          onClick={leave}
          className={dialogButton("destructive")}
        >
          <LogoutIcon />
          {leaving ? copy.leaving : copy.yes}
        </button>
      </DialogBox>
    </AlertDialog.Root>
  )
}
