# The Energy Lab: 7-Day Energy Reset

A small Next.js site for a free 7-day fitness challenge. The home page lists one lesson per day, each day page has a video and a short article, the journal page shows what an account adds, and the "How it works" page explains the challenge and answers common questions. Days unlock one at a time on a fixed schedule; a locked day shows only its title and description until its unlock time.

Visitors can create a free account with their email. Registration is optional: every unlocked lesson, video included, is open without an account. Journal entries and saved progress are not built yet, so an account does not change what the lessons show.

More detail lives in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (how the parts fit), [docs/SECURITY.md](docs/SECURITY.md) (how sign-in is protected) and [docs/decisions/](docs/decisions/) (why things are the way they are).

## Commands

```bash
pnpm dev          # start the dev server on http://localhost:3000
pnpm lint         # ESLint
pnpm typecheck    # TypeScript, no emit
pnpm test         # Vitest unit tests (content, guide, schedule, video URL and auth logic)
pnpm build        # production build
pnpm db:generate  # write a SQL migration from changes to lib/db/schema.ts
pnpm db:migrate   # apply pending migrations to the database
```

## Editing the challenge

The challenge itself lives in one typed file, `lib/challenge/content.ts`:

- `startsAt`: when day 1 unlocks, as an ISO 8601 timestamp with an offset, e.g. `"2026-12-14T06:00:00+01:00"`.
- `timeZone`: the IANA time zone used to display unlock dates, e.g. `"Europe/Rome"`.
- `days`: one entry per day, in order, with `index` running 1, 2, 3, ... Each day has a title, description, category badge, duration, `videoUrl`, and an article (`title` plus a list of paragraphs).
- `videoUrl`: a YouTube (`youtube.com/watch?v=…`, `youtu.be/…`, `youtube.com/embed/…`, `youtube.com/live/…`) or Vimeo (`vimeo.com/123`, `vimeo.com/123/hash`) page URL. Anything else shows "This video is not available yet."
- `thumbnail` (optional): a path to an image under `public/`, e.g. put the file at `public/days/day-1.jpg` and set `thumbnail: "/days/day-1.jpg"`. Without one, the card shows a gradient placeholder.
- `brand`, `title`, `description` and `footer`: the header wordmark, page title, meta description and footer text and links.

The "How it works" page (`/how-it-works`, opened by the question-mark button in the header) has its own typed file, `lib/challenge/guide.ts`. The page shows the challenge in three steps, the account comparison, and the guide's questions in an accordion, grouped by category:

- `categories`: each has an `id`, a `title` and its `entries`. An entry is an `id`, a `question` and an `answer`, which is a list of plain-text paragraphs.
- Every `id` is a lowercase slug and must stay unique across categories and entries together. A category's `id` is also its anchor, e.g. `/how-it-works#your-account`.
- `supportEmail` (optional): setting it turns on the closing "Still have a question?" line with a `mailto:` link. It is unset until a support address exists.
- `title`, `subtitle` and `description`: the page heading, the line under it and the meta description.

The three steps are written in `app/how-it-works/page.tsx`, because they take the number of days and the lesson lengths from `content.ts`. Every answer has to be true of the site as it is: a feature that is not built yet has no entry, and adds its own when it ships.

## Accounts

Visitors sign in with their email and a 6-digit code, in a dialog that opens from any "Log in" button. There are no passwords and no separate sign-up form: the first sign-in with a new address creates the account. A code is valid for 5 minutes and allows 3 attempts.

A new account then gives its name and ticks a privacy consent, once. Ticking the marketing opt-in is optional; it is only stored, no emails are sent with it.

The site knows three kinds of viewer:

| Viewer     | Who                                       | Header                                       | Guest bar (day pages, journal)            | Journal page                           |
| ---------- | ----------------------------------------- | -------------------------------------------- | ----------------------------------------- | -------------------------------------- |
| guest      | not signed in                             | "Log in or sign up"                          | "Sign up to save your progress"           | login card with the account comparison |
| onboarding | signed in, name and consent step not done | "Finish sign-up"                             | "Finish signing up to save your progress" | "Finish signing up" card               |
| member     | signed in, consent given                  | account menu (name, email, Journal, Log out) | not shown                                 | empty journal                          |

The "How it works" page has no guest bar. The button under its account comparison follows the viewer too: "Log in or sign up" for a guest, "Finish sign-up" for an unfinished sign-up, and no button for a member.

An account gates nothing. Every unlocked lesson, video included, is open to every viewer, and a locked day is locked for everyone.

The "with an account / without an account" comparison on the journal page and on the "How it works" page lives in `components/account-benefits.tsx`. It is the only place that wording is written; reuse the component wherever the comparison is needed.

## Environment

Copy `.env.example` to `.env.local` and fill it in. `.env.local` is not committed.

| Variable                | Used for                                                                              | Needed                              |
| ----------------------- | ------------------------------------------------------------------------------------- | ----------------------------------- |
| `DATABASE_URL`          | Neon pooled connection string, used by the app                                        | always                              |
| `DATABASE_URL_UNPOOLED` | Neon direct connection string, used by migrations; when empty, `DATABASE_URL` is used | optional; recommended in production |
| `BETTER_AUTH_SECRET`    | signs sessions and keys the stored sign-in codes; at least 32 characters              | always                              |
| `BETTER_AUTH_URL`       | the site's origin, e.g. `http://localhost:3000` locally                               | always                              |
| `RESEND_API_KEY`        | sends the sign-in code by email through [Resend](https://resend.com)                  | production; optional elsewhere      |
| `EMAIL_FROM`            | the sender, e.g. `The Energy Lab <login@example.com>`                                 | when `RESEND_API_KEY` is set        |

Generate a secret with:

```bash
openssl rand -base64 32
```

Without `RESEND_API_KEY`, outside production the code is printed to the dev server console instead of being emailed:

```
[auth] sign-in code for you@example.com: 123456
```

In production a missing key makes every send fail. Until a sending domain is verified in Resend, Resend only delivers to the address of the Resend account owner.

`pnpm build` completes with none of these set. Without `BETTER_AUTH_SECRET` it logs Better Auth's "default secret" error, and without `BETTER_AUTH_URL` a "Base URL is not set" warning, but it still succeeds; the running site needs them.

Sign-in expects requests from the origin in `BETTER_AUTH_URL`. To run the dev server on another port, override it for that process, e.g. `BETTER_AUTH_URL=http://localhost:3001 pnpm dev -p 3001`.

## Database

Accounts live in [Neon](https://neon.tech) Postgres, reached through [Drizzle](https://orm.drizzle.team) and the `pg` driver. The tables are Better Auth's: `user`, `session`, `account`, `verification` (which holds the sign-in codes) and `rate_limit`. The schema is in `lib/db/auth-schema.ts` and the SQL migrations are in `drizzle/`, both committed.

To change the schema:

1. After changing Better Auth plugins or the user's additional fields in `lib/auth.ts`, regenerate the schema file. The generator cannot load a config that imports `server-only`, so remove that import from the three files that have it, generate, then put the files back:

   ```bash
   sed -i.bak '/^import "server-only"$/d' lib/auth.ts lib/db/index.ts lib/email/send-sign-in-code.ts
   npx auth@latest generate --output lib/db/auth-schema.ts --yes
   for f in lib/auth.ts lib/db/index.ts lib/email/send-sign-in-code.ts; do mv "$f.bak" "$f"; done
   pnpm exec prettier --write lib/db/auth-schema.ts
   ```

   Before committing, check with `git diff` that `import "server-only"` is back in all three files and that the only other changes are the ones you made on purpose.

2. Write a migration from the schema, and check the SQL it produced in `drizzle/`:

   ```bash
   pnpm db:generate
   ```

3. Apply it:

   ```bash
   pnpm db:migrate
   ```

On Vercel, a production deploy applies pending migrations itself: `vercel.json` runs `pnpm db:migrate:deploy` before `next build`. That script skips every build that is not a production deployment, so preview deployments and local builds never touch the production database. If a migration fails, the build fails and the current deployment keeps serving.

The migration runs while the previous deployment is still live, and it stays applied if the build fails later. So every migration must work with the code that is already deployed: add columns and tables in one deploy, and remove or rename them only in a later one, once no deployed code uses them. Set `DATABASE_URL_UNPOOLED` in production too: with it, two production builds that run at the same time apply the migrations one after the other.

## Consent

The consent step stores when the privacy consent was given and which version of the wording it was, plus when the marketing opt-in was ticked. The version is `PRIVACY_CONSENT_VERSION` in `lib/auth/consent.ts`: bump it whenever the consent wording or the privacy policy changes. A consent once given is never overwritten.

The consent text links to `challenge.footer.privacyUrl` in `lib/challenge/content.ts`, which is still the `#` placeholder. Point it to the real privacy policy before launch.

## How unlocking works

Day _n_ unlocks at `startsAt + (n - 1) × 24h`, from that exact instant onwards. The check runs on the server for every request, so a locked day's video URL and article are never sent to the browser. Unlock dates are shown in `timeZone`.

Because the schedule adds whole 24-hour periods, a daylight-saving change during the challenge shifts the later unlock times by an hour in local time. Pick a start week without a clock change.

## Previewing another date

Set `CHALLENGE_NOW` to any date to see the site as it would look at that moment:

```bash
CHALLENGE_NOW=2026-12-16T12:00:00+01:00 pnpm dev
```

With the sample dates this unlocks days 1 to 3. The variable is ignored in production (`NODE_ENV=production`), so it cannot be used to unlock days on the live site.

## Adding components

The UI uses [shadcn/ui](https://ui.shadcn.com/) on Base UI. To add a component, run:

```bash
pnpm dlx shadcn@latest add button
```

This places it in `components/ui`.
