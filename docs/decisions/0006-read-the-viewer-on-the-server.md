# 0006 — Read the viewer on the server only

Date: 2026-12-14
Status: accepted

## Context

The header, the guest bar and the journal page change with who is looking. Better Auth offers both a server API and a client hook (`useSession()`). Using both means two copies of the session that can disagree, for example right after a sign-in.

## Decision

Server components call one function, `getViewer()` in [viewer.ts](../../lib/auth/viewer.ts), which reads the session from the request (memoised per render with React `cache`) and returns `guest`, `onboarding` or `member` ([viewer-status.ts](../../lib/auth/viewer-status.ts)). Client components never read the session. After a sign-in, a completed sign-up or a log-out they call `router.refresh()`, and the server renders the affected parts again.

## Consequences

- One source of truth, and the status logic is a pure function with unit tests.
- Every route that renders the header becomes dynamic. The account area and the guest bar read the viewer inside their own `<Suspense>` boundaries so the layout does not wait for it.
- A change of viewer costs a server round trip instead of an instant client update.
