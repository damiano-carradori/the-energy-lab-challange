import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Lock } from "lucide-react"

import { DayFooterNav } from "@/components/day-footer-nav"
import { DayNav } from "@/components/day-nav"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { VideoEmbed } from "@/components/video-embed"
import { challenge } from "@/lib/challenge/content"
import { getNow } from "@/lib/challenge/now"
import {
  formatUnlockAt,
  getDayStates,
  parseDayParam,
} from "@/lib/challenge/schedule"

type DayPageProps = {
  params: Promise<{ day: string }>
}

export async function generateMetadata({
  params,
}: DayPageProps): Promise<Metadata> {
  const { day: raw } = await params
  const index = parseDayParam(raw, challenge.days.length)
  if (index === null) return {}

  return { title: `Day ${index}: ${challenge.days[index - 1].title}` }
}

/**
 * One lesson. A locked day renders only its teaser (title and description)
 * and a lock panel: its video URL and article never leave the server.
 */
export default async function DayPage({ params }: DayPageProps) {
  const { day: raw } = await params
  const index = parseDayParam(raw, challenge.days.length)
  if (index === null) notFound()

  const now = await getNow()
  const states = getDayStates(challenge, now)
  const state = states[index - 1]
  const { day } = state

  return (
    <>
      <DayNav title={challenge.title} states={states} current={index} />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
        <Card>
          <CardContent className="flex flex-col items-start gap-3">
            <Badge variant="secondary">{day.badge.toUpperCase()}</Badge>
            <h1 className="font-heading text-2xl leading-tight font-semibold text-balance sm:text-3xl">
              {day.title}
            </h1>
            <p className="leading-relaxed whitespace-pre-line text-muted-foreground">
              {day.description}
            </p>
          </CardContent>
        </Card>

        {state.unlocked ? (
          <>
            <Card className="gap-0 p-3 sm:p-4">
              <VideoEmbed url={day.videoUrl} title={day.title} />
            </Card>
            <Card>
              <CardContent className="flex flex-col gap-4">
                <h2 className="flex items-center gap-3 font-heading text-xl font-semibold">
                  <span
                    aria-hidden="true"
                    className="h-6 w-1 shrink-0 rounded-full bg-primary"
                  />
                  Today&apos;s deep dive
                </h2>
                <h3 className="font-heading text-lg font-semibold text-balance">
                  {day.article.title}
                </h3>
                <div className="space-y-4">
                  {day.article.paragraphs.map((paragraph, i) => (
                    <p
                      key={i}
                      className="leading-relaxed text-muted-foreground"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Lock className="size-6" aria-hidden="true" />
              </div>
              <h2 className="font-heading text-xl font-semibold">
                This lesson is locked
              </h2>
              <p className="text-muted-foreground">
                {`This lesson unlocks on ${formatUnlockAt(state.unlockAt, challenge.timeZone)}.`}
              </p>
              <Link href="/" className={buttonVariants({ variant: "outline" })}>
                Back to all lessons
              </Link>
            </CardContent>
          </Card>
        )}

        <DayFooterNav current={index} states={states} />
      </div>
    </>
  )
}
