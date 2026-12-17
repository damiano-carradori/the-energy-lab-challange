# 0005 — Key the stored sign-in code hash with the auth secret

Date: 2026-12-16
Status: accepted

## Context

Sign-in codes are stored in the `verification` table until used or expired. Stored in plain text, a database leak would expose live codes. The email-code plugin's built-in `"hashed"` mode is an unkeyed SHA-256, and a 6-digit code has only a million values: anyone with the table can hash them all and read every live code back.

## Decision

Store codes with the plugin's custom hash option, as HMAC-SHA256 keyed with `BETTER_AUTH_SECRET` ([otp-hash.ts](../../lib/auth/otp-hash.ts), wired in [lib/auth.ts](../../lib/auth.ts)).

## Consequences

- A copy of the database alone does not reveal live codes; the secret is needed too.
- Changing `BETTER_AUTH_SECRET` invalidates every pending code, as it already signs everyone out.
- The plugin's hash option takes no secret, so the hash function reads `BETTER_AUTH_SECRET` from the environment itself and fails if it is missing.
