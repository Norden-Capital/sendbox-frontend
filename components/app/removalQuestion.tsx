"use client"

import { TrashIcon } from "@/components/icons/iconsax"

import { appCopy } from "./appCopy"
import { Question } from "./question"

/** Asks before anything is removed, always with the same words. */
export function RemovalQuestion(
  question: Omit<React.ComponentProps<typeof Question>, "words" | "Icon">
) {
  return <Question words={appCopy.removal} Icon={TrashIcon} {...question} />
}
