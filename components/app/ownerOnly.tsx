"use client"

import Link from "next/link"

import { type IconProps } from "@/components/icons/iconsax"
import { buttonVariants } from "@/components/ui/button"

import { appCopy } from "./appCopy"
import { Blank } from "./blank"
import { useFrame } from "./frameContext"
import { Screen } from "./screen"

const copy = appCopy.denied

/**
 * Keeps a page from members, who have no link to it but can type its address.
 * Only for looks: the API is what refuses them the data.
 */
export function OwnerOnly({
  path,
  children,
}: {
  path: { icon: React.ComponentType<IconProps>; text: string }[]
  children: React.ReactNode
}) {
  const { me } = useFrame()
  if (me.role === "OWNER") return children
  return (
    <Screen path={path}>
      <title>{`${copy.title} | SENDBOX`}</title>
      <Blank drawing="lock" title={copy.title} text={copy.text}>
        <Link
          href="/account"
          className={buttonVariants({ variant: "strong" })}
        >
          {copy.button}
        </Link>
      </Blank>
    </Screen>
  )
}
