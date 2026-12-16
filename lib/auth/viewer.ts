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
    console.error("[auth] could not read the session:", errorCode(error))
    return { status: "guest" }
  }
})

// The code (or name) of the innermost cause. The error itself is not logged:
// it carries the failed query and, with it, the session token.
function errorCode(error: unknown): string {
  let code = "unknown error"
  let current = error
  for (let depth = 0; depth < 5 && current instanceof Error; depth++) {
    const { code: ownCode } = current as { code?: unknown }
    code = typeof ownCode === "string" ? ownCode : current.name
    current = current.cause
  }
  return code
}
