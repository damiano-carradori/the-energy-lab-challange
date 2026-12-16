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

// A short label for a failed session read: the innermost code in the cause
// chain (a Postgres SQLSTATE such as `42P01`, or a Node code such as
// `ECONNREFUSED`), else `timeout` for pg's timeout errors, which have no code,
// else the innermost error name. The error itself is not logged: it carries
// the failed query and, with it, the session token. Codes and names come from
// outside this app, so only ones shaped like a code or a class name are
// printed.
function errorCode(error: unknown): string {
  let code: string | undefined
  let name: string | undefined
  let timedOut = false
  try {
    let current = error
    for (let depth = 0; depth < 5 && current instanceof Error; depth++) {
      const { code: ownCode } = current as { code?: unknown }
      if (typeof ownCode === "string" && /^[A-Z0-9_]{1,32}$/.test(ownCode)) {
        code = ownCode
      }
      if (/timeout/i.test(current.message)) timedOut = true
      name = /^[A-Za-z]{1,40}$/.test(current.name) ? current.name : undefined
      current = current.cause
    }
  } catch {
    // Reading the error failed; fall through with what was read so far.
  }
  return code ?? (timedOut ? "timeout" : (name ?? "unknown error"))
}
