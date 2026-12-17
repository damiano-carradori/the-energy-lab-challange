// Applies pending database migrations during a Vercel production build,
// before `next build` (see vercel.json). Every other build skips it, so
// preview deployments and local builds never touch the production database.
//
// It calls Drizzle's migrator directly rather than `drizzle-kit migrate` so
// that it can hold a Postgres advisory lock: two production builds running
// at once then apply the migrations one after the other instead of racing.
import { fileURLToPath } from "node:url"

import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import pg from "pg"

// Any fixed number works, as long as every build uses the same one.
const LOCK_ID = 4_217_310_042

const environment = process.env.VERCEL_ENV
if (environment !== "production") {
  console.log(
    `[migrate] skipped: not a production deployment (VERCEL_ENV=${environment ?? "unset"})`
  )
  process.exit(0)
}

// An advisory lock belongs to a database session, which Neon's pooler does not
// keep from one statement to the next. So the lock is taken only on the
// direct connection; without one, the migrations still run, unlocked.
const directUrl = process.env.DATABASE_URL_UNPOOLED
const connectionString = directUrl || process.env.DATABASE_URL
if (!connectionString) {
  console.error("[migrate] failed: DATABASE_URL is not set")
  process.exit(1)
}

const client = new pg.Client({
  connectionString,
  connectionTimeoutMillis: 30_000,
})
try {
  await client.connect()
  if (directUrl) {
    await client.query("select pg_advisory_lock($1)", [LOCK_ID])
  } else {
    console.warn(
      "[migrate] DATABASE_URL_UNPOOLED is not set: migrating without a lock"
    )
  }
  await migrate(drizzle({ client }), {
    migrationsFolder: fileURLToPath(new URL("../drizzle", import.meta.url)),
  })
  console.log("[migrate] the database is up to date")
} catch (error) {
  console.error(
    "[migrate] failed:",
    error instanceof Error ? error.message : error
  )
  process.exitCode = 1
} finally {
  // Closing the session also releases the lock.
  await client.end().catch(() => {})
}
