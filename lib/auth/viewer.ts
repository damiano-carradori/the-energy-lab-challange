import "server-only"

import { headers } from "next/headers"
import { cache } from "react"

import { auth } from "@/lib/auth"

import { toViewer, type Viewer } from "./viewer-status"

// Memoised per render pass, so every server component can call it freely.
export const getViewer: () => Promise<Viewer> = cache(async () => {
  // Outside the `try`: Next.js uses what `headers()` throws to mark the route
  // as dynamic.
  const requestHeaders = await headers()
  try {
    const session = await auth.api.getSession({ headers: requestHeaders })
    return toViewer(session)
  } catch (error) {
    // The viewer only changes what is offered, never what is open, so when the
    // session cannot be read (the database is unreachable) the visitor is
    // treated as a guest and the lessons stay up.
    console.error("[auth] could not read the session:", error)
    return { status: "guest" }
  }
})
