import Link from "next/link"
import { ChevronLeft, ChevronRight, House, Lock } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { challenge } from "@/lib/challenge/content"
import { formatUnlockAt, type DayState } from "@/lib/challenge/schedule"

type DayFooterNavProps = {
  current: number
  states: DayState[]
}

/**
 * Previous / Home / Next at the end of a day page. The outer slots share the
 * remaining width equally, so Home stays centered when one of them is empty.
 */
export function DayFooterNav({ current, states }: DayFooterNavProps) {
  const next = states[current] as DayState | undefined

  return (
    <nav
      aria-label="Lesson navigation"
      className="flex items-center justify-between gap-2"
    >
      <div className="flex flex-1 basis-0 justify-start">
        {current > 1 ? (
          <Link
            href={`/day/${current - 1}`}
            className={buttonVariants({ variant: "outline" })}
          >
            <ChevronLeft data-icon="inline-start" aria-hidden="true" />
            Previous
          </Link>
        ) : null}
      </div>
      <Link href="/" className={buttonVariants({ variant: "ghost" })}>
        <House data-icon="inline-start" aria-hidden="true" />
        Home
      </Link>
      <div className="flex flex-1 basis-0 justify-end">
        {next === undefined ? null : next.unlocked ? (
          <Link href={`/day/${current + 1}`} className={buttonVariants()}>
            Next
            <ChevronRight data-icon="inline-end" aria-hidden="true" />
          </Link>
        ) : (
          <Button
            type="button"
            aria-disabled="true"
            title={`Unlocks ${formatUnlockAt(next.unlockAt, challenge.timeZone)}`}
            className="cursor-not-allowed opacity-50 hover:bg-primary"
          >
            Next
            <Lock data-icon="inline-end" aria-hidden="true" />
          </Button>
        )}
      </div>
    </nav>
  )
}
