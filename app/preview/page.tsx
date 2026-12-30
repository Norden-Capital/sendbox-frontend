import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import {
  BackendStatus,
  BackendStatusLoading,
} from "@/components/home/backendStatus"
import { previewOnly } from "@/lib/previewOnly"

import { previewErrors } from "./errors"
import {
  inviteScreens,
  passwordScreens,
  type PreviewScreen,
  signInScreens,
} from "./screens"

export function generateMetadata(): Metadata {
  previewOnly()
  return { title: "Preview" }
}

/** Links to every page and state, for review. Only exists in development. */
export default function PreviewPage() {
  previewOnly()
  return (
    <main className="min-h-svh scheme-light bg-background px-5 py-12 *:mx-auto *:max-w-5xl">
      <h1 className="text-2xl font-semibold tracking-tight">Preview</h1>
      <p className="mt-1 mb-4 max-w-prose text-muted-foreground">
        Every page and state built so far. This page only exists on this
        computer, not on the live site.
      </p>
      <Suspense fallback={<BackendStatusLoading />}>
        <BackendStatus />
      </Suspense>

      <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        <Group
          title="Sign in"
          links={[
            ["/login", "Sign in"],
            ...screenLinks(signInScreens, "sign-in"),
          ]}
        />
        <Group
          title="Forgot password"
          links={[
            ["/forgot-password", "Reset your password"],
            ...screenLinks(passwordScreens),
          ]}
        />
        <Group
          title="First visit after an invitation"
          links={[
            ...screenLinks(inviteScreens),
            ["/accept-invite#code=x", "The real page, with a link that doesn't work"],
          ]}
        />
        <Group
          title="Signed in"
          links={[
            ["/", "Dashboard"],
            ["/emails", "Emails: saved emails"],
            ["/emails/pre-built", "Emails: pre-built emails"],
            ["/emails/editor/new", "Emails: the editor, still empty"],
            ["/admin", "Admin, for the owner"],
            ["/account", "My account"],
            ["/help", "Help"],
          ]}
        />
        <Group
          title="Error pages"
          links={[
            ...Object.entries(previewErrors).map(
              ([name, { title }]) =>
                [
                  `/preview/errors/${name}`,
                  /^\d/.test(name) ? `${name}: ${title}` : title,
                ] as const
            ),
            ["/an-address-that-does-not-exist", "A real 404"],
            ["/preview/crash", "A real crash (close the developer message)"],
          ]}
        />
      </div>
    </main>
  )
}

function screenLinks(
  screens: Record<string, PreviewScreen>,
  folder = "screens"
) {
  return Object.entries(screens).map(
    ([name, { label }]) => [`/preview/${folder}/${name}`, label] as const
  )
}

function Group({
  title,
  links,
}: {
  title: string
  links: (readonly [href: string, label: string])[]
}) {
  return (
    <section>
      <h2 className="font-medium">{title}</h2>
      <ul className="mt-2">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              prefetch={false}
              className="block py-1.5 text-sm underline decoration-border underline-offset-4 hover:decoration-current"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
