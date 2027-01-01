import { inTime } from "@/lib/words"

import type { SaveStep } from "./useSave"

/** The words of the email builder. Those about saving: also in editorCopy.ts. */
export const builderCopy = {
  title: "Email builder",
  kinds: {
    label: "Preview on",
    desktop: "Desktop",
    tablet: "Tablet",
    mobile: "Mobile",
  },
  device: "Device",
  width: (width: number) => `${width} px`,
  saving: {
    steps: {
      save: "Not saved",
      saving: "Saving…",
      saved: "Saved",
      failed: "Couldn't be saved",
    } satisfies Record<SaveStep, string>,
    save: "Save",
    again: "Try again",
    andClose: "Save and close",
    asFile: "Save to a file",
  },
  folderGone:
    "The folder of this email isn't there any more. It is saved, but in no folder.",
  /** What was left behind without saving */
  left: {
    whole: "This email isn't saved yet.",
    changes: "Your last changes aren't saved yet.",
    other: (at: string) => `Another version, from ${at}, isn't saved either.`,
    older: (at: string) => `You have changes that aren't saved, from ${at}.`,
    show: "Show them",
    showOther: "Show the other",
    throwAway: "Throw away",
    gone: "Thrown away.",
    undo: "Undo",
  },
  html: "HTML",
  hide: "Hide",
  structure: {
    title: "Structure",
    empty: "The parts of your email will stand here.",
    column: (count: number) => `Column ${count}`,
  },
  email: "Email",
  preview: {
    name: "Email preview",
    to: (address: string) => `to ${address}`,
  },
  testing: {
    title: "Send a test",
    to: "To which email address?",
    send: "Send",
    sending: "Sending…",
    cancel: "Cancel",
    sentTo: (address: string) => `Test sent to ${address}`,
    done: "Done",
    tooMany: (seconds?: number) => `Too many tests. Try again ${inTime(seconds)}.`,
    notSent: "The test couldn't be sent. Try again.",
    tooBig: "This email is too big to be sent. Take something out of it.",
  },
  close: (unsaved: boolean) => (unsaved ? "Close (not saved)" : "Close (saved)"),
  keys: {
    mac: { save: "⌘S", undo: "⌘Z", redo: "⇧⌘Z" },
    others: { save: "Ctrl+S", undo: "Ctrl+Z", redo: "Ctrl+Y" },
  },
}
