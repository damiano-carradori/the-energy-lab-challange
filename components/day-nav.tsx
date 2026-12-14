import Link from "next/link"
import { House } from "lucide-react"

import { challenge } from "@/lib/challenge/content"
import { formatUnlockAt, type DayState } from "@/lib/challenge/schedule"
import { cn } from "@/lib/utils"

type DayNavProps = {
  title: string
  states: DayState[]
  current: number
}

const pillClassName =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-foreground"

const linkPillClassName = cn(
  pillClassName,
  "bg-muted transition-colors hover:bg-primary/15 hover:text-foreground"
)

/**
 * The day page sub-header: challenge name, lesson counter, a progress bar of
 * the position in the challenge and round pills to jump between days.
 */
export function DayNav({ title, states, current }: DayNavProps) {
  const total = states.length

  return (
    <div className="border-b">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6">
        <div className="flex items-center justify-between gap-4 text-sm">
          <p className="min-w-0 truncate text-muted-foreground">{title}</p>
          <p className="shrink-0 font-medium tabular-nums">
            Lesson {current} of {total}
          </p>
        </div>
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={current}
          aria-label="Lesson progress"
          className="h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${(current / total) * 100}%` }}
          />
        </div>
        <nav
          aria-label="Lessons"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          <Link href="/" aria-label="All lessons" className={linkPillClassName}>
            <House className="size-4" aria-hidden="true" />
          </Link>
          {states.map(({ day, unlocked, unlockAt }) => {
            if (day.index === current) {
              return (
                <Link
                  key={day.index}
                  href={`/day/${day.index}`}
                  aria-current="page"
                  aria-label={`Day ${day.index}`}
                  className={cn(
                    pillClassName,
                    "bg-primary text-primary-foreground ring-4 ring-primary/25"
                  )}
                >
                  {day.index}
                </Link>
              )
            }

            if (unlocked) {
              return (
                <Link
                  key={day.index}
                  href={`/day/${day.index}`}
                  aria-label={`Day ${day.index}`}
                  className={linkPillClassName}
                >
                  {day.index}
                </Link>
              )
            }

            const label = `Day ${day.index}, unlocks ${formatUnlockAt(unlockAt, challenge.timeZone)}`
            return (
              <span
                key={day.index}
                aria-disabled="true"
                title={label}
                className={cn(pillClassName, "bg-muted opacity-50")}
              >
                {/* A generic span cannot carry an aria-label, so the
                    accessible name is spelled out for screen readers. */}
                <span aria-hidden="true">{day.index}</span>
                <span className="sr-only">{label}</span>
              </span>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
