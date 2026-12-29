"use client"

import { useCallback, useEffect, useState } from "react"

import { postApi } from "@/lib/callApi"

import { authCopy } from "./authCopy"
import { CheckFailed, CheckingLink } from "./notices"
import { problemText } from "./problems"

type OpenLink = {
  code: string
  /** Whose link it is. */
  email: string
  /** Call it when the link turns out to be used up. */
  onGone: () => void
}

type LinkState =
  | { is: "checking" }
  | { is: "open"; code: string; email: string }
  | { is: "gone" }
  | { is: "failed"; text: string }

const CHECKING: LinkState = { is: "checking" }

/**
 * Opened from a link in an email. Reads its code, asks the backend whether it
 * still works, and shows `children` or `gone`.
 */
export function EmailLink({
  checkAt,
  gone,
  goneTitle,
  children,
}: {
  checkAt: `/api/${string}`
  gone: React.ReactNode
  goneTitle: string
  children: (link: OpenLink) => React.ReactNode
}) {
  const [link, setLink] = useState(CHECKING)
  const [attempt, setAttempt] = useState(0)
  const onGone = useCallback(() => setLink({ is: "gone" }), [])

  // Also runs when the router shows this page again after hiding it.
  useEffect(() => {
    let left = false
    const code = readCode()

    async function look(): Promise<LinkState> {
      if (!code) return { is: "gone" }
      const result = await postApi<{ email: string }>(checkAt, { code })
      if (result.ok) return { is: "open", code, email: result.data.email }
      if (result.error.code === "LINK_INVALID") return { is: "gone" }
      return {
        is: "failed",
        text: problemText(result.error, authCopy.linkCheck.noConnection),
      }
    }

    void look().then((next) => {
      if (left) return
      hideCode(code)
      setLink(next)
    })
    return () => {
      left = true
      setLink(CHECKING)
    }
  }, [checkAt, attempt])

  // Another link opened in this tab only changes the part after "#".
  useEffect(() => {
    const lookAgain = () => {
      if (!codeInAddress()) return
      setLink(CHECKING)
      setAttempt((count) => count + 1)
    }
    addEventListener("hashchange", lookAgain)
    return () => removeEventListener("hashchange", lookAgain)
  }, [])

  useEffect(() => {
    if (link.is === "gone") document.title = `${goneTitle} | SENDBOX`
  }, [link, goneTitle])

  switch (link.is) {
    case "checking":
      return <CheckingLink />
    case "open":
      return children({ ...link, onGone })
    case "gone":
      return gone
    case "failed":
      return (
        <CheckFailed
          text={link.text}
          onRetry={() => {
            setLink(CHECKING)
            setAttempt((count) => count + 1)
          }}
        />
      )
  }
}

/** After the "#", which browsers never send, so the code can't end up in a server's log. */
function codeInAddress() {
  return new URLSearchParams(location.hash.slice(1)).get("code")
}

function readCode(): string {
  return codeInAddress() ?? history.state?.linkCode ?? ""
}

/**
 * Takes the code out of the address bar, where it could be seen, copied or
 * bookmarked. This entry of the tab's history keeps it, so that loading the page
 * again still works.
 */
function hideCode(linkCode: string) {
  if (codeInAddress() === null) return
  history.replaceState({ linkCode }, "", location.pathname)
}
