"use client"

import { useState } from "react"

import { dialogButton } from "@/components/app/dialog"
import { problemText } from "@/components/app/problems"
import { useApi } from "@/components/app/useApi"
import { editorCopy } from "@/components/editor/editorCopy"
import { useTabName } from "@/components/editor/useTabName"
import { type Design, designPath } from "@/lib/designs"
import type { Email } from "@/lib/email/model"
import { readyMade, readyMadeAsEmail } from "@/lib/email/modules/readyMade"
import { safeColor } from "@/lib/email/safe"

import { EmailFrame } from "./emailFrame"
import { emailsCopy } from "./emailsCopy"

const words = editorCopy.open

/**
 * Nothing but an email, as wide as the window: for a tab of its own. Shown in the same
 * locked frame as everywhere. A saved one comes from the API, which only gives it to
 * somebody who may see it.
 */
export function EmailAlone({ module, saved }: { module?: string; saved?: string }) {
  const ready = readyMade.find(({ id }) => id === module)
  // What can't be an id never gets into an address of the API.
  const id = !ready && saved && /^[\w-]+$/.test(saved) ? saved : undefined
  const { data, error, reload } = useApi<Design>(id ? designPath(id) : null)
  const [own] = useState(() => ready && readyMadeAsEmail(ready))
  const name = ready?.name ?? data?.name
  const email = own ?? data?.content
  useTabName(name)

  if (email && name) return <Sheet email={email} name={name} />
  if (id && !error) return null
  const isGone = !error || error.status === 404 || error.status === 400
  return (
    <main className="grid h-full place-content-center justify-items-center gap-4 pb-20 text-center">
      <div>
        <h1 className="text-[17px]/6 text-ink">
          {isGone ? words.gone : emailsCopy.preview.problem}
        </h1>
        <p className="mt-1">{isGone ? words.goneText : problemText(error)}</p>
      </div>
      {!isGone && (
        <button type="button" onClick={reload} className={dialogButton("strong")}>
          {words.again}
        </button>
      )}
    </main>
  )
}

function Sheet({ email, name }: { email: Email; name: string }) {
  const [height, setHeight] = useState<number>()
  return (
    <main
      aria-label={name}
      tabIndex={0}
      className="h-full overflow-y-auto outline-none"
      style={{ background: safeColor(email.background) ?? "#ffffff" }}
    >
      <div className="relative overflow-hidden" style={{ height: height ?? 900 }}>
        <EmailFrame
          live
          email={email}
          title={name}
          screen="full"
          scale="1"
          height={height ?? 900}
          onHeight={setHeight}
        />
      </div>
    </main>
  )
}
