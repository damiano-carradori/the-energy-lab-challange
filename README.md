# The Energy Lab: 7-Day Energy Reset

A small Next.js site for a free 7-day fitness challenge. The home page lists one lesson per day, each day page has a video and a short article, and a journal page is reserved for when accounts exist. Days unlock one at a time on a fixed schedule; a locked day shows only its title and description until its unlock time. There is no login, database or saved progress yet: the login buttons and the journal card are placeholders.

## Commands

```bash
pnpm dev        # start the dev server on http://localhost:3000
pnpm lint       # ESLint
pnpm typecheck  # TypeScript, no emit
pnpm test       # Vitest unit tests (content, schedule and video URL logic)
pnpm build      # production build
```

## Editing the challenge

Everything the site shows lives in one typed file, `lib/challenge/content.ts`:

- `startsAt`: when day 1 unlocks, as an ISO 8601 timestamp with an offset, e.g. `"2026-12-14T06:00:00+01:00"`.
- `timeZone`: the IANA time zone used to display unlock dates, e.g. `"Europe/Rome"`.
- `days`: one entry per day, in order, with `index` running 1, 2, 3, ... Each day has a title, description, category badge, duration, `videoUrl`, and an article (`title` plus a list of paragraphs).
- `videoUrl`: a YouTube (`youtube.com/watch?v=…`, `youtu.be/…`, `youtube.com/embed/…`, `youtube.com/live/…`) or Vimeo (`vimeo.com/123`, `vimeo.com/123/hash`) page URL. Anything else shows "This video is not available yet."
- `thumbnail` (optional): a path to an image under `public/`, e.g. put the file at `public/days/day-1.jpg` and set `thumbnail: "/days/day-1.jpg"`. Without one, the card shows a gradient placeholder.
- `brand`, `title`, `description` and `footer`: the header wordmark, page title, meta description and footer text and links.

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
