import Link from "next/link"
import { BookOpen } from "lucide-react"

import { DayCard } from "@/components/day-card"
import { buttonVariants } from "@/components/ui/button"
import { challenge } from "@/lib/challenge/content"
import { getNow } from "@/lib/challenge/now"
import { getDayStates } from "@/lib/challenge/schedule"

export default async function HomePage() {
  const now = await getNow()
  const states = getDayStates(challenge, now)

  return (
    <>
      <section className="border-b">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
          <h1 className="text-center font-heading text-3xl font-semibold text-balance sm:text-4xl">
            {challenge.title}
          </h1>
        </div>
      </section>
      <section
        aria-labelledby="lessons-heading"
        className="mx-auto max-w-3xl px-4 py-8"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="lessons-heading"
              className="font-heading text-xl font-semibold sm:text-2xl"
            >
              Your lessons
            </h2>
            <p className="text-sm text-muted-foreground">
              0 of {challenge.days.length} completed
            </p>
          </div>
          <Link
            href="/journal"
            className={buttonVariants({ variant: "outline" })}
          >
            <BookOpen data-icon="inline-start" aria-hidden="true" />
            Journal
          </Link>
        </div>
        <ol className="flex flex-col gap-4">
          {states.map((state) => (
            <li key={state.day.index}>
              <DayCard state={state} timeZone={challenge.timeZone} />
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
