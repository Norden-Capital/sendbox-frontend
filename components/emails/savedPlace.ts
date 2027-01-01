"use client"

import { useSyncExternalStore } from "react"

import { placeQuery } from "@/components/folders/placeQuery"
import type { PlaceId } from "@/lib/folders"

import { emailsPages } from "./emailsPages"

/**
 * Which folder or search somebody has open on the page with the saved emails. The
 * editors lead back to it, also after they were loaded again.
 */
const key = "sendbox:saved-place"

export function noteSavedPlace(query: URLSearchParams) {
  const text = query.toString()
  try {
    sessionStorage.setItem(
      key,
      text ? `${emailsPages.saved}?${text}` : emailsPages.saved
    )
  } catch {
    // Not allowed here: the editors lead to the top.
  }
}

function read() {
  try {
    return sessionStorage.getItem(key) ?? emailsPages.saved
  } catch {
    return emailsPages.saved
  }
}

/** It doesn't change while an editor is open. */
const subscribe = () => () => {}

/**
 * @param own the folder of the email, once it is saved: for who has come by its address
 * and had nothing open.
 */
export function useSavedPlace(own?: { folderId?: PlaceId }) {
  const place = useSyncExternalStore(subscribe, read, () => emailsPages.saved)
  if (!own?.folderId || place !== emailsPages.saved) return place
  return `${place}?${placeQuery.folder}=${own.folderId}`
}

/** Whether there is anything to look for. The search is in the header. */
let searchable = false
const listeners = new Set<() => void>()

export function setSearchable(now: boolean) {
  searchable = now
  listeners.forEach((listener) => listener())
}

export const useSearchable = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    () => searchable,
    () => false
  )
