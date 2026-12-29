import { notFound } from "next/navigation"

/** Call first in every page under /preview: a real 404 anywhere but development. */
export function previewOnly() {
  if (process.env.NODE_ENV !== "development") notFound()
}
