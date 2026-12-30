"use client"

import Link from "next/link"
import { useState } from "react"

import { Hint } from "@/components/app/hint"
import { Mark } from "@/components/brand/wordmark"
import { emailsPages } from "@/components/emails/emailsPages"
import type { Screen } from "@/components/emails/emailFrame"
import {
  ArrowLeft2Icon,
  EyeIcon,
  MobileIcon,
  MonitorIcon,
  RedoArrowIcon,
  UndoArrowIcon,
} from "@/components/icons/iconsax"
import { longestName } from "@/lib/designs"
import type { SaveState } from "@/lib/editor/saving"
import { cn } from "@/lib/utils"

import { editorCopy as copy } from "./editorCopy"
import { ExportButton } from "./exportButton"
import { Choice } from "./fields/choices"
import { SaveStatus } from "./saveStatus"
import type { Editor } from "./useEditor"

const screens = [
  { value: "computer", name: copy.screens.computer, Icon: MonitorIcon },
  { value: "phone", name: copy.screens.phone, Icon: MobileIcon },
] as const

export function TopBar({
  editor,
  name,
  onName,
  saving,
  onSaveAgain,
  screen,
  onScreen,
  onPreview,
}: {
  editor: Editor
  name: string
  onName: (name: string) => void
  saving: SaveState
  onSaveAgain: () => void
  screen: Screen
  onScreen: (screen: Screen) => void
  onPreview: () => void
}) {
  return (
    <header className="relative flex h-14 shrink-0 items-center gap-2 pr-3 pl-5">
      <Mark className="mr-2 h-6.5 text-ink" />
      <Hint
        text={copy.back}
        side="bottom"
        aria-label={copy.back}
        className="tile tile-button size-9 text-icon [&_svg]:size-5.25"
        render={<Link href={emailsPages.saved} />}
      >
        <ArrowLeft2Icon />
      </Hint>
      <div className="mr-2 ml-1 min-w-0">
        <Name name={name} onChange={onName} />
        <SaveStatus state={saving} onAgain={onSaveAgain} />
      </div>
      <div className="tile absolute left-1/2 -translate-x-1/2 [&>div]:min-h-9 [&>div]:bg-transparent [&_button]:h-7.5 [&_button]:w-10.5">
        <Choice
          label={copy.screens.label}
          options={screens}
          value={screen}
          onChange={onScreen}
        />
      </div>
      <div className="tile ml-auto flex h-9">
        <Steps editor={editor} className="size-9 rounded-xl" />
      </div>
      <button
        type="button"
        onClick={onPreview}
        className="tile flex h-9 shrink-0 cursor-pointer items-center gap-1.75 pr-3.5 pl-2.75 text-ink outline-offset-2 outline-ring hover:tile-lit focus-visible:outline-2 [&_svg]:size-4.5 [&_svg]:text-icon"
      >
        <EyeIcon />
        {copy.preview}
      </button>
      <ExportButton email={editor.email} name={name} />
    </header>
  )
}

/** Undo and redo, here and at the bottom of the email */
export function Steps({
  editor,
  side = "bottom",
  className,
}: {
  editor: Editor
  side?: "top" | "bottom"
  className: string
}) {
  return [
    { name: copy.undo, Icon: UndoArrowIcon, run: editor.undo, on: editor.canUndo },
    { name: copy.redo, Icon: RedoArrowIcon, run: editor.redo, on: editor.canRedo },
  ].map(({ name, Icon, run, on }) => (
    <Hint
      key={name}
      text={name}
      side={side}
      aria-label={name}
      aria-disabled={!on || undefined}
      onClick={() => on && run()}
      className={cn(
        "grid cursor-pointer place-items-center text-icon outline-ring not-aria-disabled:hover:bg-hover focus-visible:outline-2 aria-disabled:cursor-default [&_svg]:size-4.5 aria-disabled:[&_svg]:opacity-40",
        className
      )}
      render={<button type="button" />}
    >
      <Icon />
    </Hint>
  ))
}

/** An empty name isn't one: then the last one stays. */
function Name({ name, onChange }: { name: string; onChange: (name: string) => void }) {
  const [typed, setTyped] = useState<string>()
  return (
    <input
      aria-label={copy.name}
      value={typed ?? name}
      maxLength={longestName}
      autoComplete="off"
      spellCheck={false}
      onChange={(event) => {
        setTyped(event.target.value)
        const next = event.target.value.trim()
        if (next) onChange(next)
      }}
      onBlur={() => setTyped(undefined)}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur()
      }}
      className="-ml-1.75 block max-w-55 min-w-15 truncate rounded-[7px] bg-transparent px-1.75 text-[14.5px]/4.75 text-ink [field-sizing:content] outline-ring hover:bg-hover focus-visible:outline-2"
    />
  )
}
