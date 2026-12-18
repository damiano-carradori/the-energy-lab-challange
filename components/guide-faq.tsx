import { AccountBenefits } from "@/components/account-benefits"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import type { GuideCategory } from "@/lib/challenge/guide"

type GuideFaqProps = {
  categories: GuideCategory[]
}

/**
 * The questions of the "How it works" page: one section per category, each
 * with an accordion that keeps one answer open at a time. Closed answers stay
 * in the page, so the browser's find-in-page reaches them and opens them.
 */
export function GuideFaq({ categories }: GuideFaqProps) {
  return (
    <>
      {categories.map((category) => (
        <section
          key={category.id}
          aria-labelledby={category.id}
          className="flex flex-col gap-4"
        >
          <h2
            id={category.id}
            className="font-heading text-xl font-semibold sm:text-2xl"
          >
            {category.title}
          </h2>
          <Accordion multiple={false} hiddenUntilFound className="bg-card">
            {category.entries.map((entry) => (
              <AccordionItem
                key={entry.id}
                value={entry.id}
                className="group/guide-item"
              >
                {/* The ring is inset because the accordion clips what
                    overflows it; the first and last question follow its
                    rounded corners. */}
                <AccordionTrigger className="text-base group-first/guide-item:rounded-t-2xl group-last/guide-item:not-aria-expanded:rounded-b-2xl focus-visible:ring-3 focus-visible:ring-foreground focus-visible:ring-inset">
                  {entry.question}
                </AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground">
                  {entry.answer.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                  {entry.showAccountComparison ? (
                    // The questions are h3, so the comparison's groups are
                    // h4. Its own spacing replaces the answer's paragraph
                    // margin.
                    <AccountBenefits
                      headingLevel="h4"
                      className="text-foreground [&_p]:mb-0!"
                    />
                  ) : null}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ))}
    </>
  )
}
