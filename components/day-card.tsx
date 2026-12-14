import Link from "next/link"
import { ChevronRight, Clock, Lock } from "lucide-react"

import { DayThumbnail } from "@/components/day-thumbnail"
import { Card } from "@/components/ui/card"
import { formatUnlockAt, type DayState } from "@/lib/challenge/schedule"
import { cn } from "@/lib/utils"

type DayCardProps = {
  state: DayState
  timeZone: string
}

const cardClassName = "min-h-[130px] flex-row gap-0 py-0"

/**
 * One day in the home page list. An unlocked day is a single link to its
 * page; a locked day is a dimmed, non-interactive card with its unlock date.
 */
export function DayCard({ state, timeZone }: DayCardProps) {
  const { day, unlocked } = state
  const number = String(day.index).padStart(2, "0")

  const body = (
    <>
      <DayThumbnail
        day={day}
        locked={!unlocked}
        className="w-28 shrink-0 self-stretch sm:w-[200px]"
      />
      <div
        className={cn(
          "relative flex min-w-0 flex-1 flex-col gap-1 p-4",
          unlocked && "pr-10"
        )}
      >
        <span className="text-xs font-semibold text-muted-foreground tabular-nums">
          {number}
        </span>
        <h3 className="font-heading text-base leading-snug font-semibold text-balance sm:text-lg">
          {day.title}
        </h3>
        {/* A locked card is dimmed as a whole, so its unlock date uses the
            full foreground colour to stay readable. */}
        <p
          className={cn(
            "mt-auto flex items-center gap-1.5 pt-2 text-xs",
            unlocked ? "text-muted-foreground" : "text-foreground"
          )}
        >
          {unlocked ? (
            <>
              <Clock className="size-3.5 shrink-0" aria-hidden="true" />
              {day.durationMinutes} min
            </>
          ) : (
            <>
              <Lock className="size-3.5 shrink-0" aria-hidden="true" />
              Unlocks {formatUnlockAt(state.unlockAt, timeZone)}
            </>
          )}
        </p>
        {unlocked ? (
          <ChevronRight
            className="absolute top-4 right-4 size-5 text-muted-foreground transition-transform group-hover/day:translate-x-0.5"
            aria-hidden="true"
          />
        ) : null}
      </div>
    </>
  )

  if (!unlocked) {
    return (
      <Card aria-disabled="true" className={cn(cardClassName, "opacity-60")}>
        {body}
      </Card>
    )
  }

  return (
    <Link
      href={`/day/${day.index}`}
      className="group/day block rounded-4xl outline-none focus-visible:ring-3 focus-visible:ring-foreground"
    >
      <Card
        className={cn(
          cardClassName,
          "transition-shadow group-hover/day:shadow-lg"
        )}
      >
        {body}
      </Card>
    </Link>
  )
}
