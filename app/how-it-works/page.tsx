import { Suspense } from "react"
import type { Metadata } from "next"

import { AccountBenefits } from "@/components/account-benefits"
import { GuideAccountCta } from "@/components/guide-account-cta"
import { GuideFaq } from "@/components/guide-faq"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { challenge, type Challenge } from "@/lib/challenge/content"
import { guide, type GuideStep } from "@/lib/challenge/guide"

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
}

// The steps are built here, not kept in the guide, because their numbers come
// from the challenge content and must follow it when it changes.
function getSteps({ days }: Challenge): GuideStep[] {
  const durations = days.map((day) => day.durationMinutes)
  const min = Math.min(...durations)
  const max = Math.max(...durations)
  const length = min === max ? `${min}` : `${min} to ${max}`

  return [
    {
      title: "One lesson a day",
      text: `A new lesson unlocks every 24 hours, for ${days.length} days. A locked lesson shows the date and time it opens.`,
    },
    {
      title: "Watch and read",
      text: `Each lesson is a follow-along video of ${length} minutes, with a short article about the day's theme.`,
    },
    {
      title: "Go at your own pace",
      text: "A lesson stays open once it has unlocked, so you can catch up or repeat it whenever you like.",
    },
  ]
}

const headingClassName = "font-heading text-xl font-semibold sm:text-2xl"

export default function HowItWorksPage() {
  const steps = getSteps(challenge)

  return (
    <>
      <section className="border-b">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-12 text-center sm:py-16">
          <h1 className="font-heading text-3xl font-semibold text-balance sm:text-4xl">
            {guide.title}
          </h1>
          <p className="text-balance text-muted-foreground">{guide.subtitle}</p>
        </div>
      </section>
      <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-8">
        <section aria-label="The challenge in three steps">
          <ol role="list" className="flex flex-col gap-5">
            {steps.map((step, i) => (
              <li key={step.title} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-heading font-semibold text-primary-foreground"
                >
                  {i + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="font-heading text-lg leading-9 font-semibold">
                    {step.title}
                  </p>
                  <p className="leading-relaxed text-muted-foreground">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="account-heading"
          className="flex flex-col gap-4"
        >
          <h2 id="account-heading" className={headingClassName}>
            With or without an account
          </h2>
          <Card>
            <CardContent className="flex flex-col gap-6">
              <AccountBenefits />
              <Suspense
                fallback={
                  // Holds the space of the guest button, so the card does not
                  // jump when the button streams in.
                  <span
                    aria-hidden="true"
                    className={buttonVariants({
                      size: "lg",
                      className: "invisible self-center",
                    })}
                  >
                    Log in or sign up
                  </span>
                }
              >
                <GuideAccountCta className="self-center" />
              </Suspense>
            </CardContent>
          </Card>
        </section>

        <GuideFaq categories={guide.categories} />

        {guide.supportEmail ? (
          <p className="text-center text-muted-foreground">
            Still have a question? Write to us at{" "}
            <a
              href={`mailto:${guide.supportEmail}`}
              className="rounded-md font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-foreground"
            >
              {guide.supportEmail}
            </a>
            .
          </p>
        ) : null}
      </div>
    </>
  )
}
