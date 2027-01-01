import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"

import { sayProblem } from "@/components/app/messages"
import { useApi } from "@/components/app/useApi"
import { pageFrom, useQuery } from "@/components/app/useQuery"
import { hasOpenWork, workSaved } from "@/components/editor/openWork"
import { foldersCopy } from "@/components/folders/foldersCopy"
import { looseWay } from "@/components/folders/items"
import { openFolder, placeQuery, uncategorized } from "@/components/folders/placeQuery"
import { type Place, placePath } from "@/lib/folders"

import { emailsPages } from "./emailsPages"
import { setSearchable } from "./searchable"
import { notePlace } from "./wayBack"

/** As many as the API gives at once: every email comes with all that is in it. */
const size = 25

/**
 * The folder, or the search, that the address asks for.
 *
 * @param inRow how many emails there are in a row: with folders below them, those in no
 * folder show only the first one.
 */
export function usePlace(inRow: number) {
  const [query, setQuery] = useQuery()
  const { refresh, saving } = useLastSave()
  const inAddress = query.get(placeQuery.folder)
  const isLoose = inAddress === uncategorized
  const asked = {
    /** They are a part of the answer for the top. */
    isLoose,
    folder: isLoose ? null : inAddress,
    search: query.get(placeQuery.search)?.trim() ?? "",
    page: pageFrom(query),
  }
  const path = placePath(asked, size)
  const { data, error, waiting, reload, change } = useApi<Place>(path, { refresh })

  // The last answer stays until the next one is there, and so do its words.
  const [shown, setShown] = useState({ path, ...asked })
  if (!waiting && (shown.path !== path || shown.isLoose !== isLoose)) {
    setShown({ path, ...asked })
  }
  const isTop = !!data && !shown.search && !shown.isLoose && !data.folder
  const isSplit = isTop && data.folders.length > 0 && data.emails.total > 0
  const place = useMemo(() => {
    if (!data) return undefined
    const { emails } = data
    if (shown.isLoose && !shown.search) return { ...data, folders: [], path: looseWay }
    if (!isSplit) return data
    return { ...data, emails: { ...emails, items: emails.items.slice(0, inRow) } }
  }, [data, shown.isLoose, shown.search, isSplit, inRow])

  // The first folder has come, while a later page of the emails was open.
  const isTooFar = isSplit && shown.page > 0
  useEffect(() => {
    if (isTooFar) setQuery({ [placeQuery.page]: null }, true)
  }, [isTooFar, setQuery])

  // 400: what the address has can't be a folder.
  const isGone =
    !!asked.folder && !asked.search && (error?.status === 404 || error?.status === 400)
  useEffect(() => {
    if (!isGone) return
    setQuery(openFolder(null), true)
    sayProblem(foldersCopy.problems.FOLDER_NOT_FOUND)
  }, [isGone, setQuery])

  useEffect(() => notePlace(emailsPages.saved, query), [query])

  const hasAny = !!data && (!!shown.search || !isEmpty(data) || !!data.folder)
  useEffect(() => {
    if (data) setSearchable(hasAny)
  }, [data, hasAny])

  return {
    /** What is seen of it */
    place,
    /** All that the API has said */
    whole: data,
    isTop,
    /** The emails in no folder are one section there, and the folders another. */
    isSplit,
    error: isGone ? undefined : error,
    search: shown.search,
    page: shown.page,
    pages: data ? Math.ceil(data.emails.total / size) : 0,
    /** The first email is just on its way. */
    saving,
    setQuery,
    reload,
    change,
  }
}

export const isEmpty = ({ folders, emails }: Place) => !folders.length && !emails.total

/**
 * A folder starts at the top. Whoever comes back out of it, or from a search, finds
 * the page where it was. The keyboard goes on from the title.
 */
export function useScrollOfPlace(
  place: Place | undefined,
  search: string,
  page: number,
  title: React.RefObject<HTMLHeadingElement | null>
) {
  const root = useRef<HTMLDivElement>(null)
  const tops = useRef(new Map<string, number>())
  const way = place?.path.map(({ id }) => id).join("/") ?? ""
  const key = place && `${search ? `?${search}` : way}#${page}`
  const last = useRef<string>(undefined)
  useLayoutEffect(() => {
    const main = root.current?.closest("main")
    if (!main || key === undefined) return
    const before = last.current
    last.current = key
    if (before !== undefined && before !== key) {
      const isOut =
        before.startsWith("?") || before.split("#")[0].startsWith(key.split("#")[0])
      main.scrollTop = isOut ? (tops.current.get(key) ?? 0) : 0
      if (document.activeElement === document.body) {
        title.current?.focus({ preventScroll: true })
      }
    }
    const note = () => tops.current.set(key, main.scrollTop)
    main.addEventListener("scroll", note, { passive: true })
    return () => main.removeEventListener("scroll", note)
  }, [key, title])
  return root
}

/** Whoever comes from the builder may be faster than the last save. */
function useLastSave() {
  const [refresh, setRefresh] = useState(0)
  const [saving, setSaving] = useState(true)
  useEffect(() => {
    let gone = false
    const wasOpen = hasOpenWork()
    void workSaved().then(() => {
      if (gone) return
      setSaving(false)
      if (wasOpen) setRefresh((n) => n + 1)
    })
    return () => {
      gone = true
      setSaving(true)
    }
  }, [])
  return { refresh, saving }
}
