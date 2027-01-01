import type { Step } from "@/lib/folders"

import { foldersCopy } from "./foldersCopy"

/** Where a hit of a search lies. Of a long way only the start and the end. */
export function Lies({ path }: { path: Step[] }) {
  const names = [foldersCopy.top, ...path.map(({ name }) => name)]
  const shown = names.length > 3 ? [names[0], "…", ...names.slice(-2)] : names
  return (
    <p
      title={names.join(" › ")}
      className="truncate text-[12.5px]/4.5 text-muted-foreground"
    >
      {foldersCopy.search.lies} {shown.join(" › ")}
    </p>
  )
}
