import { Wordmark } from "@/components/brand/wordmark"
import { DarkCanvas } from "@/components/entry/darkCanvas"
import { entryGlow, entryPage } from "@/components/entry/entryStyles"

/**
 * Every screen but sign in: name at the top left, content in the middle of the
 * page, legal line at the bottom. Equal rows above and below keep the content
 * in the middle; a short window scrolls instead of overlapping. Kept apart from
 * SplitShell so that these screens never load the wall.
 */
export function CenteredShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={entryPage}>
      <DarkCanvas />
      <div aria-hidden className={entryGlow} />
      <main
        data-centered
        className="relative grid min-h-svh grid-cols-[minmax(0,1fr)] grid-rows-[1fr_auto_1fr] px-5 pt-5.5 pb-6 lg:px-12 lg:pt-9 lg:pb-8"
      >
        <Wordmark />
        {children}
      </main>
    </div>
  )
}
