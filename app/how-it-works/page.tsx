import type { Metadata } from "next"

import { GuideFaq } from "@/components/guide-faq"
import { guide } from "@/lib/challenge/guide"

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
}

export default function HowItWorksPage() {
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
