# 0001 — Accounts are optional and gate no content

Date: 2026-12-15
Status: accepted

## Context

The challenge is free, and its value is in the lessons. An account is meant to add things around them: saved progress, a journal, a certificate, reminders. A first design locked each day's video behind an account, which would turn registration into a toll on the lessons themselves.

## Decision

Registration is free and recommended, never required. Every unlocked lesson, video and article included, is served the same way to a guest and a member. The schedule is the only thing that locks a lesson. The site tells guests what an account adds instead, with the comparison in [account-benefits.tsx](../../components/account-benefits.tsx) on the journal page.

## Consequences

- The home page and the day pages never read the viewer, and stay the same for everyone.
- Accounts only change the header, the guest bar and the journal page.
- The reason to sign up rests on features that are not built yet; until they are, the comparison promises more than an account gives.
