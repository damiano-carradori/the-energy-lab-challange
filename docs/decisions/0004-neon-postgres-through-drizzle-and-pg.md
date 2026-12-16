# 0004 — Neon Postgres through Drizzle and node-postgres

Date: 2026-12-14
Status: accepted

## Context

Accounts need a database. The site is hosted on Vercel. Better Auth needs a database adapter, and its Drizzle adapter can run operations in interactive transactions.

## Decision

Neon Postgres, reached through Drizzle with the `pg` (node-postgres) driver on Neon's pooled connection string ([lib/db/index.ts](../../lib/db/index.ts)). The schema is Better Auth's, generated into [auth-schema.ts](../../lib/db/auth-schema.ts); `drizzle-kit` writes SQL migrations into [drizzle/](../../drizzle/), which are committed and applied with `pnpm db:migrate`, and in production by the build ([0010](0010-run-migrations-in-the-production-build.md)). Migrations use `DATABASE_URL_UNPOOLED` when it is set and fall back to `DATABASE_URL`.

## Consequences

- Neon's HTTP driver was ruled out because it supports only batched, non-interactive transactions, while the Drizzle adapter's `transaction` option needs interactive ones. The option is off in this app, as it is by default, so Better Auth runs no transactions today; `pg` keeps the option open and also runs against any Postgres, so the database can move.
- The pool connects lazily, so `next build` opens no connection; it has an error listener so a dropped idle connection does not crash the process, and connecting and each query time out after 10 seconds so a database that stops answering becomes an error instead of a request that never finishes.
- Migrations run in the production build on Vercel; see [0010](0010-run-migrations-in-the-production-build.md).
