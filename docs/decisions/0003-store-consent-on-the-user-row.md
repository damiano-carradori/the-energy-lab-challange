# 0003 — Store consent on the user row, written only by our server action

Date: 2026-12-14
Status: accepted

## Context

A new account must confirm a name and give a privacy consent before it counts as a member. We need to record when consent was given, to which wording, and whether the visitor opted into marketing. A client must not be able to set those values itself, and the server needs them on every request to know the viewer's status.

## Decision

Three nullable columns on `user`: `privacy_consent_at`, `privacy_consent_version` and `marketing_consent_at`. They are Better Auth additional fields with `input: false`, so no Better Auth endpoint accepts them, and Better Auth's `/update-user` endpoint is disabled so the name cannot be changed through it either. Our own server action, `completeSignUp` in [actions.ts](../../lib/auth/actions.ts), takes the user from the session, validates its input, and writes the name and the three columns through Drizzle. It never overwrites a first consent.

## Consequences

- The consent fields come back on the session, so the viewer's status needs no extra query.
- The consent time and version are set by the server, not by the client.
- Users cannot change their name after sign-up; a later "edit profile" feature needs its own endpoint.
- Only the latest consent is kept, not a history. A wording change is tracked by bumping `PRIVACY_CONSENT_VERSION`; asking existing members to consent again is not built.
