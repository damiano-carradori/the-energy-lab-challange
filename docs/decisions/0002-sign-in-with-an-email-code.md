# 0002 — Sign in with an email code through Better Auth, in a dialog

Date: 2026-12-14
Status: accepted

## Context

Visitors need a way to create an account and sign in that fits a short, free challenge. The options were Google sign-in, a magic link, or a one-time code by email, and a separate login page or a dialog.

## Decision

[Better Auth](https://better-auth.com) with its `emailOTP` plugin: the visitor enters an email, receives a 6-digit code and types it in. The first sign-in creates the account. The whole flow runs in one dialog ([components/sign-in/](../../components/sign-in/)) that every login button opens; there is no `/login` page. A new account then gives its name and consent in the same dialog, after the code, so asking for them never reveals whether an address is registered.

Google sign-in is deferred to its own proposal.

## Consequences

- No passwords to store or reset, and no redirect: the visitor stays on the page, and the code works even when the email is opened on another device, which a magic link would not.
- Signing in needs a working email provider (Resend) and a verified sending domain in production.
- Every sign-in costs the visitor a trip to their inbox.
