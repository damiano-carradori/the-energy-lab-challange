# Security

How the site authenticates visitors and protects the little it stores. The components named here are described in [ARCHITECTURE.md](ARCHITECTURE.md); the environment variables in the root [README](../README.md#environment).

This file is a starting point written when accounts were added.

## What is protected

The site stores accounts only: an email address, a name, consent timestamps, sessions (each with the IP address and user agent it signed in from) and pending sign-in codes. The rate limiter's counters are keyed by client IP address. Lesson content is public and lives in the repository. No page is restricted to signed-in viewers, so authentication decides what the header, guest bar and journal page show, never whether content is served ([0001](decisions/0001-accounts-are-optional.md)).

The one access rule that protects content is the schedule: a locked day's video URL and article are never sent to the browser. It runs on the server for every request and ignores accounts. `CHALLENGE_NOW`, which moves the clock for previews, is ignored when `NODE_ENV` is `production`.

## Authentication

[Better Auth](https://better-auth.com) with its email-code plugin, configured in [lib/auth.ts](../lib/auth.ts) and mounted at `/api/auth/*` ([0002](decisions/0002-sign-in-with-an-email-code.md)). There are no passwords.

- **Codes.** 6 digits, valid 5 minutes, 3 attempts; after the third wrong attempt the code stops working. Only the `sign-in` type is sent. A code is stored as HMAC-SHA256 keyed with `BETTER_AUTH_SECRET` ([otp-hash.ts](../lib/auth/otp-hash.ts)), not as a plain hash: an unkeyed SHA-256 of a 6-digit code can be reversed by hashing all million codes ([0005](decisions/0005-key-the-stored-code-hash.md)).
- **No account enumeration.** Every address gets a code, registered or not, and the first sign-in creates the account. The send is awaited so the dialog can report a failure; that leaks nothing because the response does not depend on whether the address is known. The send endpoint accepts other code types too. None of them sends an email, and the status and body of the response do not depend on whether the address is registered: `email-verification` and `forget-password` answer like a successful send (for a registered address Better Auth calls the send callback, which refuses the type; the error is logged and the response is still a success), and `change-email` answers 400 for every address before any lookup.
- **Failed sends.** If the email cannot be sent, the send endpoint answers 503 with code `SEND_FAILED`. Better Auth 1.7 would otherwise answer success; an after hook in [lib/auth.ts](../lib/auth.ts) turns the response into an error. This relies on 1.7 internals, described in the comment there: re-check it on every Better Auth upgrade ([0009](decisions/0009-report-failed-code-sends.md)).
- **Sessions.** Stored in the `session` table and referenced by Better Auth's session cookie, which is HTTP-only, `SameSite=Lax`, signed with `BETTER_AUTH_SECRET`, and `Secure` on an https origin. A sign-in lasts 30 days from the moment it happened. Better Auth extends the stored session at most once a day, on a full page load, but the cookie is not re-issued: pages read the session while rendering, where cookies cannot be set, and no client code calls Better Auth's session endpoint. So the browser is signed out 30 days after signing in, while the `session` row can stay valid until 30 days after the last visit. Some requests read the session where cookies can be set: the consent step's server action, which is the only one the app makes, and direct requests to Better Auth's public endpoints that read the session (`GET /api/auth/get-session`, and those that require a session, such as `GET /api/auth/list-accounts`). They re-issue the cookie for another 30 days, but only when the stored session was last extended a day or more earlier. A full page load extends the stored session first, so in practice the consent step re-issues the cookie only from a tab left open for a day or more without one. Logging out deletes the session.
- **Origin.** Better Auth checks the `Origin` (or, without one, the `Referer`) of requests that carry cookies, except `GET`, `HEAD` and `OPTIONS` requests, against its trusted origins: the origin in `BETTER_AUTH_URL` plus any listed, comma-separated, in `BETTER_AUTH_TRUSTED_ORIGINS`. The send-code and sign-in endpoints also check it on requests without cookies when the browser sends `Origin`, `Referer` or `Sec-Fetch-*` headers, so a first sign-in from an untrusted origin is refused with a 403 before any cookie exists. The app sets no other trusted origins and `.env.example` does not list `BETTER_AUTH_TRUSTED_ORIGINS`, so sign-in is only expected to work locally and on the production domain, not on Vercel preview deployments.

## Where the viewer is decided

Only on the server. [getViewer()](../lib/auth/viewer.ts) reads the session from the request and returns `guest`, `onboarding` or `member` ([0006](decisions/0006-read-the-viewer-on-the-server.md)). No client component reads or caches the session, so there is no client-side state that could disagree with the server.

## Writing the name and consent

Better Auth's public `/update-user` endpoint is disabled, and the three consent fields are declared with `input: false`, so no Better Auth endpoint accepts them from a client. The consent columns are written only by the `completeSignUp` server action, and the name a member has is the one that action wrote in [actions.ts](../lib/auth/actions.ts) ([0003](decisions/0003-store-consent-on-the-user-row.md)):

- A server action is a public endpoint. It takes the user from the session, never from its input, and answers `unauthenticated` without one.
- It checks its input with [parseSignUpProfile](../lib/auth/profile.ts) as if it could be anything: the name is trimmed, its runs of whitespace collapsed, and it must be 1 to 80 characters; the privacy consent must be exactly `true`; the marketing opt-in counts only when it is exactly `true`.
- The consent time is the server's clock and the version is `PRIVACY_CONSENT_VERSION`; neither comes from the client.
- A first consent is never overwritten: the action returns early for an account that already has one, and the update only matches a row whose `privacy_consent_at` is still null, so two concurrent submits cannot both write.

## Rate limiting

Better Auth's limiter, with counters in the `rate_limit` table so they hold across serverless instances ([0007](decisions/0007-database-backed-rate-limiting.md)). Per client IP:

| Endpoint                                    | Limit                                              |
| ------------------------------------------- | -------------------------------------------------- |
| `/api/auth/email-otp/send-verification-otp` | 3 a minute                                         |
| `/api/auth/sign-in/email-otp`               | 5 a minute                                         |
| other auth endpoints                        | Better Auth's and the email-code plugin's defaults |

The limiter is on only when `NODE_ENV` is `production`, which is Better Auth's default. A limited request answers 429 and the dialog asks the visitor to wait a minute.

Better Auth 1.7 takes the client IP only from the `X-Forwarded-For` header, and only when it holds a single address (no trusted proxies are configured). When it cannot resolve an IP it logs a warning and every such request shares one counter per endpoint, so on a host that does not set that header the limits apply to all visitors together.

## Public endpoints

- `/api/auth/*`: Better Auth's routes for the email-code plugin, the session and sign-out. `GET /api/auth/ok` answers `{"ok":true}` and can serve as a health check. `/update-user` is disabled.
- The `completeSignUp` server action.

## Secrets

`BETTER_AUTH_SECRET`, `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and `RESEND_API_KEY` come from the environment. `.env.local` is git-ignored; `.env.example` lists the names without values. Changing `BETTER_AUTH_SECRET` signs everyone out and invalidates every pending code, because both depend on it.

Outside production, with no `RESEND_API_KEY`, sign-in codes are printed to the server console. In production a missing key makes every send fail rather than fall back to the console.

## Known limitations

- **The consent form is tied to the session, not to an account.** On a shared browser, a consent form left open in one tab is saved to whichever account is signed in when it is submitted. Reviewed and accepted for now: binding the form to a specific account changes the interfaces of the dialog and the server action ([0008](decisions/0008-consent-form-bound-to-the-session.md)).
- **The sign-in endpoint accepts a name and an image.** `POST /api/auth/sign-in/email-otp` takes optional `name` and `image` fields and stores them, unvalidated, on an account it creates. Only a direct API call sends them; the dialog does not. `completeSignUp` replaces the name with the validated one at the consent step. The image is stored but nothing in the app reads it.
- **No CAPTCHA.** Anyone can make the site email a code to any address. The per-IP limit of 3 sends a minute bounds it; a spread-out sender is not stopped.
- **No rate limiting in development.** The limiter runs only when `NODE_ENV` is `production`, so `pnpm dev` accepts unlimited attempts.
- **Failed-send detection depends on Better Auth internals** (see Authentication). An upgrade can silently turn a failed send back into a success response.
- **The privacy policy link is a placeholder.** The required consent links to `challenge.footer.privacyUrl`, which is `#`. Consent given before it points to a real policy is recorded with the current `PRIVACY_CONSENT_VERSION`.
- **No account deletion or data export.** A user cannot delete their account or download their data from the site; it has to be done in the database.
