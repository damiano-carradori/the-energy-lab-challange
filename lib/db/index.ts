import "server-only"

import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import * as schema from "./schema"

// The pool connects lazily on the first query, so importing this module (for
// example during `next build`) never opens a connection.
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
// An idle client dropped by the server emits `error` on the pool; without a
// listener Node treats it as uncaught and the process exits.
pool.on("error", (error) => {
  console.error("[db] idle client error:", error.message)
})

export const db = drizzle({ client: pool, schema })
