"use client"

import { useEffect, useSyncExternalStore } from "react"

import { placeQuery } from "@/components/folders/placeQuery"
import type { PlaceId } from "@/lib/folders"

import { emailsPages } from "./emailsPages"

/**
 * Where the builder leads back to: the folder, the search, or the kind of ready-made
 * emails that somebody came from. Also after it was loaded again.
 */
const key = "sendbox:way-back"

/** The list that was seen last, since the page was loaded */
let last: string | undefined

export function notePlace(page: string, query: URLSearchParams) {
  last = query.size ? `${page}?${query}` : page
}

/** Kept with the address of the email, so that another one doesn't lead there too. */
type Noted = { at: string; place: string }

function read() {
  if (last) return last
  try {
    const noted = JSON.parse(sessionStorage.getItem(key) ?? "null") as Noted | null
    return noted?.at === location.pathname ? noted.place : undefined
  } catch {
    return undefined
  }
}

function keep(place: string) {
  try {
    const noted: Noted = { at: location.pathname, place }
    sessionStorage.setItem(key, JSON.stringify(noted))
  } catch {
    // Not allowed here. It only matters after the page is loaded again.
  }
}

/** It doesn't change while the builder is open. */
const subscribe = () => () => {}

/** @param folderId where the email is, for who has come straight to it */
export function useWayBack(folderId?: PlaceId) {
  const place = useSyncExternalStore(subscribe, read, () => undefined)
  useEffect(() => {
    if (place) keep(place)
  }, [place])
  if (place) return place
  return folderId
    ? `${emailsPages.saved}?${placeQuery.folder}=${encodeURIComponent(folderId)}`
    : emailsPages.saved
}

/** The same email has an address of its own now. Nothing is loaded. */
export function changeAddress(address: string) {
  const place = read()
  history.replaceState(null, "", address)
  if (place) keep(place)
}
