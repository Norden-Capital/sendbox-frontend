/**
 * Iconsax, Linear style, free set: the same signs as in iconsax.tsx, only as lines. Kept
 * inside the code for the same reason. Their lines are as strong as those of the
 * builder's own icons, 2px at 20px: components/builder/switchIcons.tsx.
 */

import type { IconProps } from "./iconsax"

function LinearIcon({
  className,
  children,
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {children}
    </svg>
  )
}

/** add */
export function AddIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M6 12H18" />
      <path d="M12 18V6" />
    </LinearIcon>
  )
}

/** align-horizontally */
export function AlignHorizontallyIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M4.75 17.4V6.6C4.75 5.1 5.39 4.5 6.98 4.5H8.02C9.61 4.5 10.25 5.1 10.25 6.6V17.4C10.25 18.9 9.61 19.5 8.02 19.5H6.98C5.39 19.5 4.75 18.9 4.75 17.4Z" />
      <path d="M13.25 15.4V8.6C13.25 7.1 13.89 6.5 15.48 6.5H16.52C18.11 6.5 18.75 7.1 18.75 8.6V15.4C18.75 16.9 18.11 17.5 16.52 17.5H15.48C13.89 17.5 13.25 16.9 13.25 15.4Z" />
      <path d="M2 12H4.4" />
      <path d="M11 12H13" />
      <path d="M22 12H19.31" />
    </LinearIcon>
  )
}

/** align-top */
export function AlignTopIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M10.5 19.9V4.1C10.5 2.6 9.86 2 8.27 2H4.23C2.64 2 2 2.6 2 4.1V19.9C2 21.4 2.64 22 4.23 22H8.27C9.86 22 10.5 21.4 10.5 19.9Z" />
      <path d="M22 12.9V4.1C22 2.6 21.36 2 19.77 2H15.73C14.14 2 13.5 2.6 13.5 4.1V12.9C13.5 14.4 14.14 15 15.73 15H19.77C21.36 15 22 14.4 22 12.9Z" />
    </LinearIcon>
  )
}

/** archive-add */
export function ArchiveAddIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M14.5 10.65H9.5" />
      <path d="M12 8.21V13.21" />
      <path d="M16.82 2H7.18C5.05 2 3.32 3.74 3.32 5.86V19.95C3.32 21.75 4.61 22.51 6.19 21.64L11.07 18.93C11.59 18.64 12.43 18.64 12.94 18.93L17.82 21.64C19.4 22.52 20.69 21.76 20.69 19.95V5.86C20.68 3.74 18.95 2 16.82 2Z" />
    </LinearIcon>
  )
}

/** arrow-left-2 */
export function ArrowLeft2Icon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M14.75 5.5L8.25 12L14.75 18.5" />
    </LinearIcon>
  )
}

/** code-circle */
export function CodeCircleIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M8 10L6 12L8 14" />
      <path d="M16 10L18 12L16 14" />
      <path d="M12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22Z" />
      <path d="M13 9.67L11 14.33" />
    </LinearIcon>
  )
}

/** copy */
export function CopyIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M16 12.9V17.1C16 20.6 14.6 22 11.1 22H6.9C3.4 22 2 20.6 2 17.1V12.9C2 9.4 3.4 8 6.9 8H11.1C14.6 8 16 9.4 16 12.9Z" />
      <path d="M22 6.9V11.1C22 14.6 20.6 16 17.1 16H16V12.9C16 9.4 14.6 8 11.1 8H8V6.9C8 3.4 9.4 2 12.9 2H17.1C20.6 2 22 3.4 22 6.9Z" />
    </LinearIcon>
  )
}

/** document-text */
export function DocumentTextIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M21 7V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V7C3 4 4.5 2 8 2H16C19.5 2 21 4 21 7Z" />
      <path d="M14.5 4.5V6.5C14.5 7.6 15.4 8.5 16.5 8.5H18.5" />
      <path d="M8 13H12" />
      <path d="M8 17H16" />
    </LinearIcon>
  )
}

/** export-arrow-01 */
export function ExportArrow01Icon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M16.44 8.9C20.04 9.21 21.51 11.06 21.51 15.11V15.24C21.51 19.71 19.72 21.5 15.25 21.5H8.74C4.27 21.5 2.48 19.71 2.48 15.24V15.11C2.48 11.09 3.93 9.24 7.47 8.91" />
      <path d="M12 15V3.62" />
      <path d="M15.35 5.85L12 2.5L8.65 5.85" />
    </LinearIcon>
  )
}

/** gallery */
export function GalleryIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" />
      <path d="M9 10C10.1 10 11 9.1 11 8C11 6.9 10.1 6 9 6C7.9 6 7 6.9 7 8C7 9.1 7.9 10 9 10Z" />
      <path d="M2.67 18.95L7.6 15.64C8.39 15.11 9.53 15.17 10.24 15.78L10.57 16.07C11.35 16.74 12.61 16.74 13.39 16.07L17.55 12.5C18.33 11.83 19.59 11.83 20.37 12.5L22 13.9" />
    </LinearIcon>
  )
}

/** gallery-add */
export function GalleryAddIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M9 10C10.1 10 11 9.1 11 8C11 6.9 10.1 6 9 6C7.9 6 7 6.9 7 8C7 9.1 7.9 10 9 10Z" />
      <path d="M13 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22H15C20 22 22 20 22 15V10" />
      <path d="M15.75 5H21.25" />
      <path d="M18.5 7.75V2.25" />
      <path d="M2.67 18.95L7.6 15.64C8.39 15.11 9.53 15.17 10.24 15.78L10.57 16.07C11.35 16.74 12.61 16.74 13.39 16.07L17.55 12.5C18.33 11.83 19.59 11.83 20.37 12.5L22 13.9" />
    </LinearIcon>
  )
}

/** gallery-edit */
export function GalleryEditIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M9 10C10.1 10 11 9.1 11 8C11 6.9 10.1 6 9 6C7.9 6 7 6.9 7 8C7 9.1 7.9 10 9 10Z" />
      <path d="M13 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22H15C20 22 22 20 22 15V10" />
      <path d="M19.14 2.59L15.51 6.22C15.37 6.36 15.23 6.63 15.21 6.83L15.01 8.22C14.94 8.72 15.29 9.07 15.79 9L17.18 8.8C17.37 8.77 17.65 8.64 17.79 8.5L21.42 4.87C22.05 4.24 22.34 3.52 21.42 2.6C20.49 1.66 19.77 1.96 19.14 2.59Z" />
      <path d="M18.62 3.11C18.93 4.21 19.79 5.07 20.89 5.38" />
      <path d="M2.67 18.95L7.6 15.64C8.39 15.11 9.53 15.17 10.24 15.78L10.57 16.07C11.35 16.74 12.61 16.74 13.39 16.07L17.55 12.5C18.33 11.83 19.59 11.83 20.37 12.5L22 13.9" />
    </LinearIcon>
  )
}

/** grid-add */
export function GridAddIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M22 8.27V4.23C22 2.64 21.36 2 19.77 2H15.73C14.14 2 13.5 2.64 13.5 4.23V8.27C13.5 9.86 14.14 10.5 15.73 10.5H19.77C21.36 10.5 22 9.86 22 8.27Z" />
      <path d="M10.5 8.52V3.98C10.5 2.57 9.86 2 8.27 2H4.23C2.64 2 2 2.57 2 3.98V8.51C2 9.93 2.64 10.49 4.23 10.49H8.27C9.86 10.5 10.5 9.93 10.5 8.52Z" />
      <path d="M10.5 19.77V15.73C10.5 14.14 9.86 13.5 8.27 13.5H4.23C2.64 13.5 2 14.14 2 15.73V19.77C2 21.36 2.64 22 4.23 22H8.27C9.86 22 10.5 21.36 10.5 19.77Z" />
      <path d="M14.5 17.5H20.5" />
      <path d="M17.5 20.5V14.5" />
    </LinearIcon>
  )
}

/** link-2 */
export function Link2Icon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M13.5 12C13.5 15.18 10.93 17.75 7.75 17.75C4.57 17.75 2 15.18 2 12C2 8.82 4.57 6.25 7.75 6.25" />
      <path d="M10 12C10 8.69 12.69 6 16 6C19.31 6 22 8.69 22 12C22 15.31 19.31 18 16 18" />
    </LinearIcon>
  )
}

/** link-square */
export function LinkSquareIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M8.18 16.02C7.42 15.95 6.67 15.6 6.09 14.99C4.77 13.6 4.77 11.32 6.09 9.93L8.28 7.63C9.6 6.24 11.77 6.24 13.1 7.63C14.42 9.02 14.42 11.3 13.1 12.69L12.01 13.84" />
      <path d="M15.82 7.98C16.58 8.05 17.33 8.4 17.91 9.01C19.23 10.4 19.23 12.68 17.91 14.07L15.72 16.37C14.4 17.76 12.23 17.76 10.9 16.37C9.58 14.98 9.58 12.7 10.9 11.31L11.99 10.16" />
      <path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" />
    </LinearIcon>
  )
}

/** maximize-2 */
export function Maximize2Icon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M2 9V6.5C2 4.01 4.01 2 6.5 2H9" />
      <path d="M15 2H17.5C19.99 2 22 4.01 22 6.5V9" />
      <path d="M22 16V17.5C22 19.99 19.99 22 17.5 22H16" />
      <path d="M9 22H6.5C4.01 22 2 19.99 2 17.5V15" />
    </LinearIcon>
  )
}

/** menu */
export function MenuIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M17.54 8.31C18.9 8.31 20 7.21 20 5.85C20 4.49 18.9 3.39 17.54 3.39C16.18 3.39 15.08 4.49 15.08 5.85C15.08 7.21 16.18 8.31 17.54 8.31Z" />
      <path d="M6.46 8.31C7.82 8.31 8.92 7.21 8.92 5.85C8.92 4.49 7.82 3.39 6.46 3.39C5.1 3.39 4 4.49 4 5.85C4 7.21 5.1 8.31 6.46 8.31Z" />
      <path d="M17.54 20.61C18.9 20.61 20 19.51 20 18.15C20 16.79 18.9 15.69 17.54 15.69C16.18 15.69 15.08 16.79 15.08 18.15C15.08 19.51 16.18 20.61 17.54 20.61Z" />
      <path d="M6.46 20.61C7.82 20.61 8.92 19.51 8.92 18.15C8.92 16.79 7.82 15.69 6.46 15.69C5.1 15.69 4 16.79 4 18.15C4 19.51 5.1 20.61 6.46 20.61Z" />
    </LinearIcon>
  )
}

/** minus */
export function MinusIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M6 12H18" />
    </LinearIcon>
  )
}

/** mobile */
export function MobileIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <g transform="translate(4 2)">
        <path d="M16 5V15C16 19 15 20 11 20H5C1 20 0 19 0 15V5C0 1 1 0 5 0H11C15 0 16 1 16 5Z" />
        <path d="M10 3.5H6" />
        <path d="M8 17.1C8.86 17.1 9.55 16.41 9.55 15.55C9.55 14.69 8.86 14 8 14C7.14 14 6.45 14.69 6.45 15.55C6.45 16.41 7.14 17.1 8 17.1Z" />
      </g>
    </LinearIcon>
  )
}

/** monitor */
export function MonitorIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M6.44 2H17.55C21.11 2 22 2.89 22 6.44V12.77C22 16.33 21.11 17.21 17.56 17.21H6.44C2.89 17.22 2 16.33 2 12.78V6.44C2 2.89 2.89 2 6.44 2Z" />
      <path d="M12 17.22V22" />
      <path d="M2 13H22" />
      <path d="M7.5 22H16.5" />
    </LinearIcon>
  )
}

/** mouse-square */
export function MouseSquareIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M22 12V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22H12" />
      <path d="M20.96 17.84L19.33 18.39C18.88 18.54 18.52 18.89 18.37 19.35L17.82 20.98C17.35 22.39 15.37 22.36 14.93 20.95L13.08 15C12.72 13.82 13.81 12.72 14.98 13.09L20.94 14.94C22.34 15.38 22.36 17.37 20.96 17.84Z" />
    </LinearIcon>
  )
}

/** paragraphspacing */
export function ParagraphspacingIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M3 22H21" />
      <path d="M3 2H21" />
      <path d="M12 6V18" />
      <path d="M14.83 7.72L12 4.89L9.17 7.72" />
      <path d="M14.83 15.89L12 18.72L9.17 15.89" />
    </LinearIcon>
  )
}

/** row-horizontal */
export function RowHorizontalIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M10.5 19.9V4.1C10.5 2.6 9.86 2 8.27 2H4.23C2.64 2 2 2.6 2 4.1V19.9C2 21.4 2.64 22 4.23 22H8.27C9.86 22 10.5 21.4 10.5 19.9Z" />
      <path d="M22 19.9V4.1C22 2.6 21.36 2 19.77 2H15.73C14.14 2 13.5 2.6 13.5 4.1V19.9C13.5 21.4 14.14 22 15.73 22H19.77C21.36 22 22 21.4 22 19.9Z" />
    </LinearIcon>
  )
}

/** search-normal */
export function SearchNormalIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M11 20C15.97 20 20 15.97 20 11C20 6.03 15.97 2 11 2C6.03 2 2 6.03 2 11C2 15.97 6.03 20 11 20Z" />
      <path d="M18.9 20.46C19.18 22.12 20.35 22.46 21.48 21.22C22.52 20.08 22.12 18.96 20.6 18.73C19.47 18.55 18.71 19.33 18.9 20.46Z" />
    </LinearIcon>
  )
}

/** setting-4 */
export function Setting4Icon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M22 6.5H16" />
      <path d="M6 6.5H2" />
      <path d="M10 10C11.93 10 13.5 8.43 13.5 6.5C13.5 4.57 11.93 3 10 3C8.07 3 6.5 4.57 6.5 6.5C6.5 8.43 8.07 10 10 10Z" />
      <path d="M22 17.5H18" />
      <path d="M8 17.5H2" />
      <path d="M14 21C15.93 21 17.5 19.43 17.5 17.5C17.5 15.57 15.93 14 14 14C12.07 14 10.5 15.57 10.5 17.5C10.5 19.43 12.07 21 14 21Z" />
    </LinearIcon>
  )
}

/** share */
export function ShareIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M16.96 6.17C18.96 7.56 20.34 9.77 20.62 12.32" />
      <path d="M3.49 12.37C3.75 9.83 5.11 7.62 7.09 6.22" />
      <path d="M8.19 20.94C9.35 21.53 10.67 21.86 12.06 21.86C13.4 21.86 14.66 21.56 15.79 21.01" />
      <path d="M12.06 7.7C13.6 7.7 14.84 6.46 14.84 4.92C14.84 3.39 13.6 2.14 12.06 2.14C10.52 2.14 9.28 3.39 9.28 4.92C9.28 6.46 10.52 7.7 12.06 7.7Z" />
      <path d="M4.83 19.92C6.37 19.92 7.61 18.67 7.61 17.14C7.61 15.6 6.37 14.36 4.83 14.36C3.29 14.36 2.05 15.6 2.05 17.14C2.05 18.67 3.29 19.92 4.83 19.92Z" />
      <path d="M19.17 19.92C20.71 19.92 21.95 18.67 21.95 17.14C21.95 15.6 20.71 14.36 19.17 14.36C17.63 14.36 16.39 15.6 16.39 17.14C16.39 18.67 17.63 19.92 19.17 19.92Z" />
    </LinearIcon>
  )
}

/** smallcaps */
export function SmallcapsIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M1.99 5.93V4.42C1.99 3.4 2.82 2.57 3.84 2.57H16.76C17.78 2.57 18.61 3.4 18.61 4.42V5.93" />
      <path d="M10.3 18.1V3.32" />
      <path d="M6.9 18.1H12.48" />
      <path d="M13.68 10.34H20.69C21.42 10.34 22.01 10.93 22.01 11.66V12.46" />
      <path d="M16.08 21.43V10.87" />
      <path d="M13.94 21.43H18.22" />
    </LinearIcon>
  )
}

/** text */
export function TextIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M2.67 7.17V5.35C2.67 4.2 3.6 3.28 4.74 3.28H19.26C20.41 3.28 21.33 4.21 21.33 5.35V7.17" />
      <path d="M12 20.72V4.11" />
      <path d="M8.06 20.72H15.94" />
    </LinearIcon>
  )
}

/** text-bold */
export function TextBoldIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M4.88 4.5C4.88 3.4 5.78 2.5 6.88 2.5H12C14.62 2.5 16.75 4.63 16.75 7.25C16.75 9.87 14.62 12 12 12H4.88V4.5Z" />
      <path d="M4.88 12H14.38C17 12 19.13 14.13 19.13 16.75C19.13 19.37 17 21.5 14.38 21.5H6.88C5.78 21.5 4.88 20.6 4.88 19.5V12V12Z" />
    </LinearIcon>
  )
}

/** text-italic */
export function TextItalicIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M9.62 3H18.87" />
      <path d="M5.12 21H14.37" />
      <path d="M14.25 3L9.75 21" />
    </LinearIcon>
  )
}

/** text-underline */
export function TextUnderlineIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M5 21H19" />
      <path d="M5 3V10C5 13.87 8.13 17 12 17C15.87 17 19 13.87 19 10V3" />
    </LinearIcon>
  )
}

/** textalign-center */
export function TextalignCenterIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M3 4.5H21" />
      <path d="M7.26 9.5H16.74" />
      <path d="M3 14.5H21" />
      <path d="M7.26 19.5H16.74" />
    </LinearIcon>
  )
}

/** textalign-justifycenter */
export function TextalignJustifycenterIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M3 4.5H21" />
      <path d="M3 9.5H21" />
      <path d="M3 14.5H21" />
      <path d="M3 19.5H21" />
    </LinearIcon>
  )
}

/** textalign-left */
export function TextalignLeftIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M3 4.5H21" />
      <path d="M3 9.5H12.47" />
      <path d="M3 14.5H21" />
      <path d="M3 19.5H12.47" />
    </LinearIcon>
  )
}

/** textalign-right */
export function TextalignRightIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M3 4.5H21" />
      <path d="M11.53 9.5H21" />
      <path d="M3 14.5H21" />
      <path d="M11.53 19.5H21" />
    </LinearIcon>
  )
}

/** tick-circle */
export function TickCircleIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z" />
      <path d="M7.75 12L10.58 14.83L16.25 9.17" />
    </LinearIcon>
  )
}

/** top-bottom-grid */
export function TopBottomGridIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M22 10.9V4.1C22 2.6 21.36 2 19.77 2H15.73C14.14 2 13.5 2.6 13.5 4.1V10.9C13.5 12.4 14.14 13 15.73 13H19.77C21.36 13 22 12.4 22 10.9Z" />
      <path d="M22 19.9V18.1C22 16.6 21.36 16 19.77 16H15.73C14.14 16 13.5 16.6 13.5 18.1V19.9C13.5 21.4 14.14 22 15.73 22H19.77C21.36 22 22 21.4 22 19.9Z" />
      <path d="M10.5 13.1V19.9C10.5 21.4 9.86 22 8.27 22H4.23C2.64 22 2 21.4 2 19.9V13.1C2 11.6 2.64 11 4.23 11H8.27C9.86 11 10.5 11.6 10.5 13.1Z" />
      <path d="M10.5 4.1V5.9C10.5 7.4 9.86 8 8.27 8H4.23C2.64 8 2 7.4 2 5.9V4.1C2 2.6 2.64 2 4.23 2H8.27C9.86 2 10.5 2.6 10.5 4.1Z" />
    </LinearIcon>
  )
}

/** trash */
export function TrashIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M21 5.98C17.67 5.65 14.32 5.48 10.98 5.48C9 5.48 7.02 5.58 5.04 5.78L3 5.98" />
      <path d="M8.5 4.97L8.72 3.66C8.88 2.71 9 2 10.69 2H13.31C15 2 15.13 2.75 15.28 3.67L15.5 4.97" />
      <path d="M18.85 9.14L18.2 19.21C18.09 20.78 18 22 15.21 22H8.79C6 22 5.91 20.78 5.8 19.21L5.15 9.14" />
      <path d="M10.33 16.5H13.66" />
      <path d="M9.5 12.5H14.5" />
    </LinearIcon>
  )
}

/** video-square */
export function VideoSquareIcon(props: IconProps) {
  return (
    <LinearIcon {...props}>
      <path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" />
      <path d="M9.1 12V10.52C9.1 8.61 10.45 7.84 12.1 8.79L13.38 9.53L14.66 10.27C16.31 11.22 16.31 12.78 14.66 13.73L13.38 14.47L12.1 15.21C10.45 16.16 9.1 15.38 9.1 13.48V12Z" />
    </LinearIcon>
  )
}
