import "server-only"

import { headers } from "next/headers"
import { cache } from "react"

import { auth } from "@/lib/auth"

import { toViewer, type Viewer } from "./viewer-status"

// Memoised per render pass, so every server component can call it freely.
export const getViewer: () => Promise<Viewer> = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() })
  return toViewer(session)
})
