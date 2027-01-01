"use client"

import { useState } from "react"

import { Hint } from "@/components/app/hint"
import { ExportArrow01Icon, Link2Icon } from "@/components/icons/iconsaxLinear"
import { asAnyLink } from "@/lib/editor/videoLink"
import { cn } from "@/lib/utils"

import { editorCopy } from "../editorCopy"
import { field, iconButton, input } from "./rows"

type Props = {
  label: string
  value: string
  onChange: (value: string) => void
}

export function WordsField({ label, value, onChange }: Props) {
  return (
    <div className={field}>
      <input
        aria-label={label}
        value={value}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        className={input}
      />
    </div>
  )
}

/** Several lines, or code */
export function LinesField({
  label,
  value,
  onChange,
  code,
}: Props & { code?: boolean }) {
  return (
    <div className={cn(field, "h-auto px-3 py-2.25")}>
      <textarea
        aria-label={label}
        value={value}
        spellCheck={!code}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          input,
          "resize-none",
          code ? "h-42.5 font-mono text-[12.5px]/4.75" : "h-9.5 text-[13.5px]/4.75"
        )}
      />
    </div>
  )
}

/**
 * What somebody types only counts once it is a whole link. Until then it stays in
 * the field, and the email keeps the one before.
 */
export function useLink(
  value: string,
  onChange: (link: string) => void,
  read: (typed: string) => string | undefined = asAnyLink
) {
  const [typed, setTyped] = useState<string>()
  const link = typed === undefined ? undefined : typed.trim() ? read(typed) : ""
  // After an undo, what was typed is no longer what the email says.
  const shown =
    typed !== undefined && (link === undefined || link === value) ? typed : value
  return {
    notWhole: typed !== undefined && link === undefined,
    props: {
      type: "text",
      inputMode: "url",
      value: shown,
      autoComplete: "off",
      spellCheck: false,
      maxLength: 2000,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        const text = event.target.value
        setTyped(text)
        const next = text.trim() ? read(text) : ""
        if (next !== undefined && next !== value) onChange(next)
      },
      onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") event.currentTarget.blur()
      },
    } as const,
  }
}

export function LinkField({
  label,
  value,
  onChange,
  read,
}: Props & { read?: (typed: string) => string | undefined }) {
  const { notWhole, props } = useLink(value, onChange, read)
  const { open, notWhole: words } = editorCopy.link
  return (
    <>
      <div
        className={cn(
          field,
          notWhole && "not-focus-within:shadow-[inset_0_0_0_2px_var(--destructive)]"
        )}
      >
        <Link2Icon />
        <input
          {...props}
          aria-label={label}
          aria-invalid={notWhole || undefined}
          placeholder="https://"
          className={input}
        />
        {/^https?:/i.test(value) && !notWhole && (
          <Hint
            text={open}
            aria-label={open}
            className={cn(iconButton, "-mr-1.75 size-7 [&_svg]:size-4.25")}
            render={<a href={value} target="_blank" rel="noopener noreferrer" />}
          >
            <ExportArrow01Icon />
          </Hint>
        )}
      </div>
      {notWhole && (
        <p role="status" className="text-xs/4 text-(--wrong)">
          {words}
        </p>
      )}
    </>
  )
}
