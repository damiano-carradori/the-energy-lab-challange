# 0009 — Report a failed code send as an error through an after hook

Date: 2026-12-16
Status: accepted

## Context

The code email is sent inside Better Auth's `sendVerificationOTP` callback and awaited, so that the dialog can tell the visitor when it fails. In Better Auth 1.7, an error thrown by that callback is logged and swallowed, and the endpoint still answers success. The visitor would wait for an email that never comes.

## Decision

When the send fails, the callback marks the request's context object, and an after hook in [lib/auth.ts](../../lib/auth.ts) turns that request's response into a 503 with code `SEND_FAILED`. Errors for code types other than sign-in are thrown without the mark, so they still answer success and cannot reveal which addresses are registered.

## Consequences

- The dialog shows "We couldn't send the code" instead of a code step that can never succeed.
- It relies on two Better Auth 1.7 internals, described in the comment in `lib/auth.ts`: the swallowed error, and the callback's `ctx.context` being the same object the after hook receives. Check both on every Better Auth upgrade; if either changes, failed sends go back to answering success.
