import { apiFetch } from "@/lib/api"
import { cn } from "@/lib/utils"

/** Asks the backend on every request, so render it inside a Suspense boundary. */
export async function BackendStatus() {
  const health = await apiFetch<{ status: string } | null>("/actuator/health")
  const connected = health.ok && health.data?.status === "UP"

  return connected ? (
    <StatusLine dot="bg-emerald-500">Backend connected</StatusLine>
  ) : (
    <StatusLine dot="bg-destructive">Backend not connected</StatusLine>
  )
}

export function BackendStatusLoading() {
  return (
    <StatusLine dot="animate-pulse bg-muted-foreground">
      Checking backend…
    </StatusLine>
  )
}

function StatusLine({ dot, children }: { dot: string; children: string }) {
  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <span aria-hidden className={cn("size-2 rounded-full", dot)} />
      {children}
    </p>
  )
}
