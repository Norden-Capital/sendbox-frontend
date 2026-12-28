import { Suspense } from "react"

import {
  BackendStatus,
  BackendStatusLoading,
} from "@/components/home/backendStatus"

export default function Home() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-3">
      <h1 className="font-heading text-2xl font-semibold">SENDBOX</h1>
      <Suspense fallback={<BackendStatusLoading />}>
        <BackendStatus />
      </Suspense>
    </main>
  )
}
