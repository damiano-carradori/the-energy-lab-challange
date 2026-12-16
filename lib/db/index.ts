import "server-only"

import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import * as schema from "./schema"

// The pool connects lazily on the first query, so importing this module (for
// example during `next build`) never opens a connection.
// The timeouts turn a database that accepts connections but does not answer
// into an error, which the callers can handle, instead of a request that
// never finishes. pg waits forever by default.
// `query_timeout` only bounds how long this process waits: it does not cancel
// the query on the server, so a write that timed out may still have happened.
// Before turning on the adapter's `transaction` option, add a server-side
// `statement_timeout` too, or a timed-out statement can leave a transaction
// open on a pooled connection.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10_000,
  query_timeout: 10_000,
})
// An idle client dropped by the server emits `error` on the pool; without a
// listener Node treats it as uncaught and the process exits.
pool.on("error", (error) => {
  console.error("[db] idle client error:", error.message)
})

export const db = drizzle({ client: pool, schema })
