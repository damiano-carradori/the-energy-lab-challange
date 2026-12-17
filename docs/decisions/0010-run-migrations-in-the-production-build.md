# 0010 — Run migrations in the production build

Date: 2026-12-16
Status: accepted

## Context

Migrations were applied by hand with `pnpm db:migrate` before a deploy. A forgotten run ships code that expects tables or columns the database does not have, and sign-in breaks until someone notices. The site deploys on Vercel, where every push to a branch also builds a preview deployment.

## Decision

[vercel.json](../../vercel.json) sets the build command to `pnpm db:migrate:deploy && pnpm build`. [scripts/migrate-on-deploy.mjs](../../scripts/migrate-on-deploy.mjs) applies the pending migrations with Drizzle's migrator when `VERCEL_ENV` is `production`, and exits without connecting otherwise. On the direct connection (`DATABASE_URL_UNPOOLED`) it holds a Postgres advisory lock while it migrates. Drizzle applies all pending migrations in one transaction.

## Consequences

- No manual step before a production deploy. A failed migration fails the build, and the current deployment keeps serving.
- The migration runs while the previous deployment is live, and stays applied if the build fails after it. Every migration must work with the code already deployed: add first, remove or rename in a later deploy.
- Preview deployments never migrate. A preview that needs a schema change runs against a database that does not have it; previews cannot sign in anyway (see [SECURITY.md](../SECURITY.md#authentication)).
- Two production builds that run at the same time take turns through the lock. Without `DATABASE_URL_UNPOOLED` there is no lock, because Neon's pooler does not keep a session; the second build may then fail and need a redeploy.
- `vercel.json` overrides the build command set in the Vercel dashboard.
- Running `pnpm build` anywhere else does not migrate; `pnpm db:migrate` stays the way to migrate by hand.
