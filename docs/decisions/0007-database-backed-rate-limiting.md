# 0007 — Rate-limit with counters in the database

Date: 2026-12-14
Status: accepted

## Context

The send-code endpoint makes the site email any address it is given, and the sign-in endpoint accepts guesses at a 6-digit code. Both need a limit. Better Auth's limiter keeps its counters in memory by default, which does nothing on Vercel, where each request may reach a fresh instance.

## Decision

Better Auth's limiter with `storage: "database"`, so counters live in the `rate_limit` table ([lib/auth.ts](../../lib/auth.ts)). Per IP: 3 code sends a minute and 5 sign-in attempts a minute. The limiter is on only when `NODE_ENV` is `production`, Better Auth's default.

## Consequences

- Limits hold across serverless instances without another service such as Redis.
- Each limited request costs extra database queries.
- A per-IP limit bounds abuse but does not stop a sender spread over many addresses; there is no CAPTCHA.
- `pnpm dev` is not limited.
