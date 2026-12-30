import Link from "next/link"

import { choiceCard, ChoiceContent, scaledDrawing } from "./choiceCard"
import { NewEmailDrawing, ReadyMadeModulesDrawing } from "./drawings/cardDrawings"
import { ModuleStory } from "./drawings/moduleStory"
import { emailsCopy } from "./emailsCopy"
import { emailsPages } from "./emailsPages"

const copy = emailsCopy.saved

/** What Saved shows until something is: see savedEmails.tsx. */
export function SavedModules() {
  return (
    <div className="mx-auto flex max-w-255 flex-col px-5 pt-[calc(7svh-10px)] pb-6">
      <h1 className="text-center text-[31px]/10 text-ink">{copy.title}</h1>
      <p className="mt-4 text-center text-[14.5px]/5">{copy.text}</p>
      <div className="mt-10 grid h-[clamp(430px,calc(100svh-301px),660px)] grid-cols-[minmax(0,3fr)_minmax(0,1fr)] gap-5.5">
        <div className="storyBox flex items-center overflow-hidden rounded-2xl border border-line">
          <ModuleStory />
        </div>
        <div className="grid min-h-0 grid-rows-[minmax(0,1fr)_minmax(0,1fr)] gap-5.5">
          <Link href={emailsPages.newEmail} className={choiceCard}>
            <ChoiceContent
              {...copy.newEmail}
              drawing={<NewEmailDrawing className={scaledDrawing} />}
            />
          </Link>
          <Link href={emailsPages.preBuilt} className={choiceCard}>
            <ChoiceContent
              {...copy.readyMade}
              drawing={<ReadyMadeModulesDrawing className={scaledDrawing} />}
            />
          </Link>
        </div>
      </div>
    </div>
  )
}
