# Architecture

A Next.js App Router site for a 7-day challenge. Lesson content is a typed file in the repository; the only data in a database is accounts. Setup, environment variables and commands are in the root [README](../README.md); how sign-in is protected is in [SECURITY.md](SECURITY.md).

This file is a starting point written when accounts were added. It covers the challenge content only as far as accounts touch it.

## Components

| Part               | Files                                                                                                                                                                                                                                                       | What it does                                                                                                                                                                                                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Challenge content  | [content.ts](../lib/challenge/content.ts), [schedule.ts](../lib/challenge/schedule.ts), [now.ts](../lib/challenge/now.ts)                                                                                                                                   | The days, their videos and articles, and the unlock schedule. Evaluated on the server for every request.                                                                                                                                                 |
| Pages              | [app/page.tsx](../app/page.tsx), [day/[day]/page.tsx](<../app/(inner)/day/[day]/page.tsx>), [journal/page.tsx](<../app/(inner)/journal/page.tsx>), [how-it-works/page.tsx](../app/how-it-works/page.tsx)                                                    | Home, one page per day, the journal, and "How it works". Every route is rendered on demand.                                                                                                                                                              |
| Layouts            | [app/layout.tsx](../app/layout.tsx), [(inner)/layout.tsx](<../app/(inner)/layout.tsx>)                                                                                                                                                                      | The root layout renders the header, footer and the sign-in provider. The inner layout (day pages and journal) adds the guest bar. The home page and "How it works" sit outside it, so they have no guest bar: "How it works" has its own sign-up button. |
| Guide              | [guide.ts](../lib/challenge/guide.ts), [guide-faq.tsx](../components/guide-faq.tsx), [guide-account-cta.tsx](../components/guide-account-cta.tsx)                                                                                                           | The questions and answers of the "How it works" page, the accordion that shows them, and the page's sign-up button.                                                                                                                                      |
| Auth server        | [lib/auth.ts](../lib/auth.ts), [api/auth/[...all]/route.ts](../app/api/auth/[...all]/route.ts)                                                                                                                                                              | Better Auth with the email-code plugin, mounted at `/api/auth/*`.                                                                                                                                                                                        |
| Viewer             | [viewer.ts](../lib/auth/viewer.ts), [viewer-status.ts](../lib/auth/viewer-status.ts)                                                                                                                                                                        | `getViewer()` turns the request's session into one of three statuses. The only way server components learn who is looking.                                                                                                                               |
| Sign-up step       | [actions.ts](../lib/auth/actions.ts), [profile.ts](../lib/auth/profile.ts), [consent.ts](../lib/auth/consent.ts)                                                                                                                                            | The `completeSignUp` server action that stores the name and consent.                                                                                                                                                                                     |
| Sign-in UI         | [components/sign-in/](../components/sign-in/), [account-area.tsx](../components/account-area.tsx), [account-menu.tsx](../components/account-menu.tsx), [guest-bar-gate.tsx](../components/guest-bar-gate.tsx), [guest-bar.tsx](../components/guest-bar.tsx) | One dialog for the whole flow, opened by every login button, and the parts of the header and guest bar that depend on the viewer.                                                                                                                        |
| Account comparison | [account-benefits.tsx](../components/account-benefits.tsx)                                                                                                                                                                                                  | The "with an account / without an account" list. Knows nothing about the viewer and has no actions.                                                                                                                                                      |
| Email              | [send-sign-in-code.ts](../lib/email/send-sign-in-code.ts), [sign-in-email.ts](../lib/email/sign-in-email.ts)                                                                                                                                                | Sends the code through Resend, or prints it to the console outside production when no API key is set.                                                                                                                                                    |
| Database           | [lib/db/](../lib/db/), [drizzle/](../drizzle/), [drizzle.config.ts](../drizzle.config.ts)                                                                                                                                                                   | Drizzle over a `pg` pool on Neon Postgres. Better Auth's tables only.                                                                                                                                                                                    |

## Viewer

Every server component that depends on who is looking calls `getViewer()`. It reads the session from the request headers once per render ([React `cache`](https://react.dev/reference/react/cache)) and returns one of:

| Status       | Meaning                                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------------------------- |
| `guest`      | no session                                                                                                            |
| `onboarding` | a session whose user has no `privacyConsentAt`: the code was verified but the name and consent step was not completed |
| `member`     | a session whose user has `privacyConsentAt`                                                                           |

```mermaid
stateDiagram-v2
    [*] --> guest
    guest --> onboarding: code verified, new account
    guest --> member: code verified, consent already given
    onboarding --> member: completeSignUp saved name and consent
    onboarding --> guest: "use a different email" (signs out)
    member --> guest: log out
```

What each status sees in the header, the guest bar, the journal page and under the comparison on the "How it works" page is listed in the [README](../README.md#accounts). Those four are the only places that read the viewer: [account-area.tsx](../components/account-area.tsx), [guest-bar-gate.tsx](../components/guest-bar-gate.tsx), [journal/page.tsx](<../app/(inner)/journal/page.tsx>) and [guide-account-cta.tsx](../components/guide-account-cta.tsx).

The home page and the day pages do not read the viewer. An account gates no content ([0001](decisions/0001-accounts-are-optional.md)).

The session is read only on the server. Client components do not hold session state: after a sign-in, a completed sign-up or a log-out they call `router.refresh()`, and the server renders the header, the guest bar and the current page again for the new viewer ([0006](decisions/0006-read-the-viewer-on-the-server.md)).

## Rendering

`getViewer()` reads request headers and `getNow()` awaits `connection()`, so every route is dynamic. The header's account area and the guest bar each read the viewer inside their own `<Suspense>` boundary, so the root layout does not wait for the session; the header's fallback holds the space of the login button. The journal page awaits the viewer in the page itself. The "How it works" page awaits nothing: only its sign-up button reads the viewer, inside its own `<Suspense>` boundary, with a fallback that holds the space of the guest's button.

## Sign-in flow

`SignInProvider` wraps the app, renders `SignInDialog` once and exposes `useSignIn().open(step)`. Every login button is a `SignInButton`, which calls `open("email")`, or `open("profile")` for "Finish sign-up".

```mermaid
stateDiagram-v2
    [*] --> Email: any "Log in" button
    Email --> Code: code sent
    Email --> Email: send failed or rate limited
    Code --> Code: wrong or expired code, or resend
    Code --> Email: use a different email
    Code --> Profile: verified, no consent yet
    Code --> [*]: verified, consent already given
    Profile --> [*]: name and privacy consent saved
    Profile --> Onboarding: dialog closed
    Profile --> Email: use a different email (signs out)
    Onboarding --> Profile: "Finish sign-up" button
```

1. **Email.** The dialog calls `authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" })`. Better Auth stores a hash of a new 6-digit code in `verification` and calls `sendVerificationOTP` in [lib/auth.ts](../lib/auth.ts), which awaits the email. If the email cannot be sent, the endpoint answers 503 with code `SEND_FAILED` and the dialog says so ([0009](decisions/0009-report-failed-code-sends.md)).
2. **Code.** `authClient.signIn.emailOtp({ email, otp })` checks the code. A first sign-in creates the user. The session cookie is set and the returned user tells the dialog whether consent was already given.
3. **Profile.** New accounts give a name, tick the required privacy consent and optionally the marketing opt-in. The dialog checks the answers with `parseSignUpProfile`, then calls the `completeSignUp` server action, which checks them again ([0003](decisions/0003-store-consent-on-the-user-row.md)).

Codes are valid for 5 minutes and allow 3 attempts. A sign-in lasts 30 days from the moment it happened: the stored session is extended once a day, but the cookie is not re-issued (see [SECURITY.md](SECURITY.md)).

## Data model

Better Auth's tables, in [auth-schema.ts](../lib/db/auth-schema.ts), with SQL migrations in [drizzle/](../drizzle/):

| Table          | Holds                                                                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `user`         | one row per account: email, name, and the three consent columns below                                                                   |
| `session`      | one row per sign-in, with the IP address and user agent it came from; deleted with the user                                             |
| `account`      | linked sign-in providers; empty while email codes are the only method (a provider such as Google would add rows); deleted with the user |
| `verification` | pending sign-in codes, stored as a keyed hash and deleted once used ([0005](decisions/0005-key-the-stored-code-hash.md))                |
| `rate_limit`   | request counters of the rate limiter, keyed by client IP address and path                                                               |

Consent columns on `user`, declared as Better Auth additional fields with `input: false`:

| Column                    | Meaning                                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| `privacy_consent_at`      | when the privacy consent was given; `null` means sign-up is not finished (status `onboarding`) |
| `privacy_consent_version` | `PRIVACY_CONSENT_VERSION` from [consent.ts](../lib/auth/consent.ts) at that moment             |
| `marketing_consent_at`    | when the marketing opt-in was ticked; `null` means no opt-in                                   |

The app connects through Neon's pooled connection string; migrations use the direct one when `DATABASE_URL_UNPOOLED` is set ([0004](decisions/0004-neon-postgres-through-drizzle-and-pg.md)). A production build on Vercel applies pending migrations before `next build` ([0010](decisions/0010-run-migrations-in-the-production-build.md)). The `pg` pool connects lazily, so importing the database module during `next build` opens no connection.

## Invariants

- The schedule is the only thing that locks a lesson. A locked day's video URL and article never leave the server, for any viewer.
- No page shows a viewer less content for not having an account.
- `getViewer()` is the only source of the viewer on the server; no client component reads the session.
- When the session cannot be read (the database is unreachable), `getViewer()` logs the error and returns `guest`, so the lesson pages keep working. A signed-in visitor sees the guest header until the database is back.
- The consent columns are written only by `completeSignUp`, and a first consent is never overwritten.
- `components/account-benefits.tsx` is the only place the account comparison is worded.

## Not built yet

The account comparison lists saved progress, a personal journal, a completion certificate and email reminders. None of them exists yet: an account currently changes the header, the guest bar, the journal page and the button on the "How it works" page only. Each is planned as separate work, as is Google sign-in.

The guide on the "How it works" page has no entries for these features: an answer that explains a button that does not exist is worse than no answer. Each feature adds its own entries to [guide.ts](../lib/challenge/guide.ts) when it ships.

## Open items

Each is described where it belongs; this list only collects them.

- **The comparison promises features that do not exist** (above). Going live before they are built means the journal page and the "How it works" page advertise things a member cannot use yet.
- **Resend sending domain.** Until one is verified, codes reach only the Resend account owner's address ([README](../README.md#environment)).
- **Support address.** None exists yet, so the "How it works" page ships without its contact line. Setting `guide.supportEmail` turns it on ([README](../README.md#editing-the-challenge)).
- **"How it works" copy.** The steps, questions and answers are example content, like the lessons. Their facts were confirmed; the final wording is still to be defined.
- **Privacy policy URL.** The required consent links to a `#` placeholder ([README](../README.md#consent)).
- **Migrations must be backward compatible.** A production build applies them while the previous deployment is still serving ([README](../README.md#database)).
- **Vercel preview deployments** are not expected to sign in, because `BETTER_AUTH_URL` is one fixed origin ([SECURITY.md](SECURITY.md#authentication)).
- **No CAPTCHA** on the send-code endpoint, and the other accepted gaps in [SECURITY.md](SECURITY.md#known-limitations).
