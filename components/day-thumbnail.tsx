import Image from "next/image"
import { Lock, Play } from "lucide-react"

import type { ChallengeDay } from "@/lib/challenge/content"
import { cn } from "@/lib/utils"

type DayThumbnailProps = {
  day: ChallengeDay
  locked?: boolean
  className?: string
}

/**
 * Decorative day artwork: the day's image (or a themed gradient when it has
 * none), a "DAY n" ribbon and a play or lock badge. It fills the size its
 * parent gives it and is hidden from assistive tech, since the card's text
 * already carries the same information.
 */
export function DayThumbnail({ day, locked, className }: DayThumbnailProps) {
  const Icon = locked ? Lock : Play

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden bg-linear-to-br from-primary/30 via-muted to-primary/10",
        className
      )}
    >
      {day.thumbnail ? (
        <Image
          src={day.thumbnail}
          alt=""
          fill
          sizes="(min-width: 640px) 200px, 112px"
          className="object-cover"
        />
      ) : null}
      <span className="absolute top-3 left-3 rounded-full bg-primary px-2 py-1 text-[0.625rem] leading-none font-bold tracking-wider text-primary-foreground uppercase">
        Day {day.index}
      </span>
      <span className="absolute inset-0 m-auto flex size-10 items-center justify-center rounded-full bg-background/70 text-foreground shadow-sm backdrop-blur-sm sm:size-12">
        <Icon className={cn("size-4 sm:size-5", !locked && "translate-x-px")} />
      </span>
    </div>
  )
}
