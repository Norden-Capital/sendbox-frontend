import { Fragment } from "react"

/** An IPv6 address is long: it may break after each colon. */
export function IpAddress({ children }: { children: string }) {
  const parts = children.split(":")
  return parts.map((part, index) => (
    <Fragment key={index}>
      {part}
      {index < parts.length - 1 && (
        <>
          :<wbr />
        </>
      )}
    </Fragment>
  ))
}
