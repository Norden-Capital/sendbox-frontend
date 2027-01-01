"use client"

import { createContext, useContext } from "react"

import * as bulk from "@/components/icons/iconsax"
import type { Icon } from "@/components/icons/iconsax"
import * as linear from "@/components/icons/iconsaxLinear"

/** Whether the signs in the panel and on the email are lines, as in the new builder */
export const LineSigns = createContext(false)

type Name = keyof typeof linear

const sign = (name: Name): Icon => {
  const Bulk = bulk[name]
  const Linear = linear[name]
  return function Sign(props) {
    return useContext(LineSigns) ? <Linear {...props} /> : <Bulk {...props} />
  }
}

export const AddIcon = sign("AddIcon")
export const AlignHorizontallyIcon = sign("AlignHorizontallyIcon")
export const AlignTopIcon = sign("AlignTopIcon")
export const ArchiveAddIcon = sign("ArchiveAddIcon")
export const ArrowLeft2Icon = sign("ArrowLeft2Icon")
export const CodeCircleIcon = sign("CodeCircleIcon")
export const CopyIcon = sign("CopyIcon")
export const DocumentTextIcon = sign("DocumentTextIcon")
export const ExportArrow01Icon = sign("ExportArrow01Icon")
export const GalleryIcon = sign("GalleryIcon")
export const GalleryAddIcon = sign("GalleryAddIcon")
export const GalleryEditIcon = sign("GalleryEditIcon")
export const GridAddIcon = sign("GridAddIcon")
export const Link2Icon = sign("Link2Icon")
export const LinkSquareIcon = sign("LinkSquareIcon")
export const Maximize2Icon = sign("Maximize2Icon")
export const MenuIcon = sign("MenuIcon")
export const MinusIcon = sign("MinusIcon")
export const MobileIcon = sign("MobileIcon")
export const MonitorIcon = sign("MonitorIcon")
export const MouseSquareIcon = sign("MouseSquareIcon")
export const ParagraphspacingIcon = sign("ParagraphspacingIcon")
export const RowHorizontalIcon = sign("RowHorizontalIcon")
export const SearchNormalIcon = sign("SearchNormalIcon")
export const Setting4Icon = sign("Setting4Icon")
export const ShareIcon = sign("ShareIcon")
export const SmallcapsIcon = sign("SmallcapsIcon")
export const TextIcon = sign("TextIcon")
export const TextBoldIcon = sign("TextBoldIcon")
export const TextItalicIcon = sign("TextItalicIcon")
export const TextUnderlineIcon = sign("TextUnderlineIcon")
export const TextalignCenterIcon = sign("TextalignCenterIcon")
export const TextalignJustifycenterIcon = sign("TextalignJustifycenterIcon")
export const TextalignLeftIcon = sign("TextalignLeftIcon")
export const TextalignRightIcon = sign("TextalignRightIcon")
export const TickCircleIcon = sign("TickCircleIcon")
export const TopBottomGridIcon = sign("TopBottomGridIcon")
export const TrashIcon = sign("TrashIcon")
export const VideoSquareIcon = sign("VideoSquareIcon")
