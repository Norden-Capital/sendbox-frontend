import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

import { api } from "@/components/app/api"
import type { ApiError, ApiResult } from "@/lib/apiResult"
import { designCalls, designPath, type KeptSection } from "@/lib/designs"
import type { Section } from "@/lib/editor/parts"
import type { Page } from "@/lib/people"

/** As many as the API gives at once */
const size = 25

type State = { sections: readonly KeptSection[]; total: number }

const calls = designCalls(api)

const getPage = (page: number) => api.get<Page<KeptSection>>(calls.keptPath(page, size))

/** The sections that the team has kept for later, the newest first. */
export function useKept() {
  const [state, setState] = useState<State>({ sections: [], total: 0 })

  const add = useCallback(
    ({ items, total }: Page<KeptSection>) =>
      setState(({ sections }) => {
        const ids = new Set(sections.map(({ id }) => id))
        return {
          sections: [...sections, ...items.filter(({ id }) => !ids.has(id))],
          total,
        }
      }),
    []
  )
  // Without an answer there is no group. Nothing else needs it.
  useEffect(() => {
    void getPage(0).then((first) => first.ok && add(first.data))
  }, [add])

  const actions = useMemo(
    () => ({
      /** Those behind the first ones. Gives back what went wrong. */
      async loadMore(have: number): Promise<ApiError | undefined> {
        const more = await getPage(Math.floor(have / size))
        if (!more.ok) return more.error
        add(more.data)
      },
      async keep(id: string, name: string, section: Section) {
        const kept = await calls.keep(id, name, section)
        if (kept.ok) {
          setState(({ sections, total }) => ({
            sections: [kept.data, ...sections],
            total: total + 1,
          }))
        }
        return kept
      },
      async remove(id: string): Promise<ApiResult<null>> {
        const removed = await api.delete(designPath(id))
        // Somebody else was faster: it is gone all the same.
        if (!removed.ok && removed.error.code !== "NOT_FOUND") return removed
        setState(({ sections, total }) => ({
          sections: sections.filter((each) => each.id !== id),
          total: total - 1,
        }))
        return { ok: true, data: null }
      },
    }),
    [add]
  )
  return useMemo(() => ({ ...state, ...actions }), [state, actions])
}

export type Kept = ReturnType<typeof useKept>

type Keeping = Pick<Kept, "keep"> & {
  /** Opens the group in the panel. */
  onShow: () => void
}

export const KeepingContext = createContext<Keeping | null>(null)

export function useKeeping() {
  const keeping = useContext(KeepingContext)
  if (!keeping) throw new Error("Only inside the editor.")
  return keeping
}
