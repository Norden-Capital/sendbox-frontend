"use client"

import { useRef } from "react"

import { changeEmail } from "@/lib/editor/change"
import { hasOnlyWords, colorOfLook } from "@/lib/editor/looks"
import {
  pageLook,
  setPageButtonColor,
  setPageButtonLook,
  setPageColor,
  setPageFont,
  setPageLinkColor,
  usualColor,
} from "@/lib/editor/pageLook"
import { type Color, type Email, emailWidth } from "@/lib/email/model"

import { FontRow } from "./controls"
import { editorCopy } from "./editorCopy"
import { ColorRow } from "./fields/colorField"
import { ButtonLooks } from "./fields/looks"
import { Row, TallRow } from "./fields/rows"
import type { Editor } from "./useEditor"

const { did, page: copy } = editorCopy

/** The look of the whole email */
export function PageSettings({ editor }: { editor: Editor }) {
  const { email } = editor
  const look = pageLook(email)
  /** The email as it was when a color window opened: see pageLook.ts. */
  const start = useRef(email)
  const color = (
    label: string,
    value: Color,
    change: (email: Email, start: Email, color: Color) => Email
  ) => (
    <ColorRow
      label={label}
      value={value}
      onOpen={() => {
        start.current = email
      }}
      onChange={(color, stroke) => {
        const from = start.current
        editor.change(did.page, (email) => change(email, from, color), { key: stroke })
      }}
    />
  )
  return (
    <>
      <div className="divide-y divide-part border-b border-part">
        <h2 className="flex h-13 items-center px-4.5 text-[17px]/6 text-ink">
          {copy.title}
        </h2>
        {color(copy.background, email.background, (email, _, background) =>
          changeEmail(email, { background })
        )}
        <FontRow
          value={look.font}
          onChange={(font) =>
            editor.change(did.page, (email) => setPageFont(email, font))
          }
        />
        {color(copy.color, look.color, setPageColor)}
        {color(copy.linkColor, look.linkColor, setPageLinkColor)}
        <TallRow label={copy.buttons}>
          <ButtonLooks
            label={copy.buttons}
            look={look.button}
            ground="#ffffff"
            onChange={(name) =>
              editor.change(did.page, (email) => setPageButtonLook(email, name))
            }
          />
        </TallRow>
        {color(copy.buttonColor, colorOfLook(look.button), (email, start, color) =>
          setPageButtonColor(email, start, color, "shape")
        )}
        {!hasOnlyWords(look.button) &&
          color(
            copy.buttonWords,
            look.button.color ?? usualColor,
            (email, start, color) => setPageButtonColor(email, start, color, "words")
          )}
        <Row label={copy.width}>
          <span className="text-muted-foreground">{emailWidth} px</span>
        </Row>
      </div>
      <p className="px-4.5 pt-3.5 text-[13px]/4.5 text-muted-foreground">{copy.note}</p>
    </>
  )
}
