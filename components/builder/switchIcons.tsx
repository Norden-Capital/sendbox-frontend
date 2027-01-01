/**
 * The icons of the builder's boxes: our own drawings after the user's pictures, and
 * NOT Iconsax as everywhere else. 20px, with lines of 2px and round corners.
 */

type IconProps = React.ComponentProps<"svg">

function LineIcon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  )
}

export function DesktopIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="1" y="1" width="18" height="13" rx="2" />
      <path
        d="M8 15h4v2h-4zM6 17h8a1 1 0 0 1 0 2h-8a1 1 0 0 1 0-2z"
        fill="currentColor"
        stroke="none"
      />
    </LineIcon>
  )
}

/** A screen, and below it a filled part with a hole. Only the width is another. */
function HeldIcon({ wide, ...props }: IconProps & { wide: number }) {
  const left = 10 - wide / 2
  const screen = wide - 4
  return (
    <LineIcon fillRule="evenodd" {...props}>
      <path
        d={`M${left + 3} 0h${wide - 6}a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3h-${wide - 6}a3 3 0 0 1-3-3v-14a3 3 0 0 1 3-3zM${left + 3} 2a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h${screen - 2}a1 1 0 0 0 1-1v-11a1 1 0 0 0-1-1zM10 16.35a1.15 1.15 0 1 0 0 2.3a1.15 1.15 0 1 0 0-2.3z`}
        fill="currentColor"
        stroke="none"
      />
    </LineIcon>
  )
}

export const TabletIcon = (props: IconProps) => <HeldIcon wide={16} {...props} />
export const MobileIcon = (props: IconProps) => <HeldIcon wide={12} {...props} />

export function DownIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M6 8l4 4 4-4" />
    </LineIcon>
  )
}

export function HtmlIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4 6.75L0.9 10L4 13.25M16 6.75L19.1 10L16 13.25M10.9 3.9L7.6 16.1" />
    </LineIcon>
  )
}

export function CrossIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
    </LineIcon>
  )
}

export function EyeIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M1 10C3 6.2 6.2 4 10 4S17 6.2 19 10C17 13.8 13.8 16 10 16S3 13.8 1 10z" />
      <circle cx="10" cy="10" r="2.5" />
    </LineIcon>
  )
}

/** The same eye, open around the line that crosses it */
export function EyeOffIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M7.6 4.3A9.4 9.4 0 0 1 10 4C13.8 4 17 6.2 19 10A13.6 13.6 0 0 1 16.9 12.9M13.4 15.3A9 9 0 0 1 10 16C6.2 16 3 13.8 1 10A13.3 13.3 0 0 1 4.3 6.1M2.5 2.5l15 15" />
    </LineIcon>
  )
}

/** A paper plane */
export function SendIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M18 2L9 11M18 2L12.25 18L9 11L2 7.75Z" />
    </LineIcon>
  )
}

/** Two sheets, one behind the other */
export function CopyIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="7" y="7" width="11" height="11" rx="2.5" />
      <path d="M13 3.9A2.5 2.5 0 0 0 10.6 2H4.5A2.5 2.5 0 0 0 2 4.5V10.6A2.5 2.5 0 0 0 3.9 13" />
    </LineIcon>
  )
}

export function TickIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M3.75 10.75L8 15L16.25 5.5" />
    </LineIcon>
  )
}

/** A clock that goes back */
export function HistoryIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M2.75 3.5V8H7.25M3.1 8A7.5 7.5 0 1 1 3.8 13.75M10.4 6V10.25L13 12" />
    </LineIcon>
  )
}

export function UndoIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M7 3.25L2.75 7.5L7 11.75M2.75 7.5H12.25A4.6 4.6 0 0 1 12.25 16.7H8.5" />
    </LineIcon>
  )
}

export function RedoIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M13 3.25L17.25 7.5L13 11.75M17.25 7.5H7.75A4.6 4.6 0 0 0 7.75 16.7H11.5" />
    </LineIcon>
  )
}

/** Without its lower edge: there is room for a sign. */
const openCloud =
  "M3.25 14.9A3.5 3.5 0 0 1 4.4 8.1A5.2 5.2 0 0 1 14.9 6.55A4.25 4.25 0 0 1 15.9 14.9"

export function CloudIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4.5 15.1A3.5 3.5 0 0 1 4.4 8.1A5.2 5.2 0 0 1 14.9 6.55A4.25 4.25 0 0 1 14.9 15.05Z" />
    </LineIcon>
  )
}

export function CloudTickIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d={openCloud} />
      <path d="M6.9 13.4L9.1 15.6L13.5 10.5" />
    </LineIcon>
  )
}

export function CloudCrossIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d={openCloud} />
      <path d="M7.4 11.5l4.6 4.6M12 11.5l-4.6 4.6" />
    </LineIcon>
  )
}

/** Open a little further. The arrows are a group of their own, so that they can turn. */
export function CloudChangeIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M2.6 13.2A3.5 3.5 0 0 1 4.4 8.1A5.2 5.2 0 0 1 14.9 6.55A4.25 4.25 0 0 1 17.4 13.4" />
      <g strokeWidth="1.8">
        <path d="M6.2 13.6A3.7 3.7 0 0 1 12.2 11.2M13.2 14.4A3.7 3.7 0 0 1 7.2 16.8" />
        <path
          d="M13.6 9.2V12.7H10.1zM5.8 18.8V15.3H9.3z"
          fill="currentColor"
          strokeWidth="0.6"
        />
      </g>
    </LineIcon>
  )
}
