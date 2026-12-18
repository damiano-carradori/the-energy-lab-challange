import { Check, X } from "lucide-react"

import { cn } from "@/lib/utils"

type Benefit = { text: string; included: boolean }

// The single place this wording lives. Some of these features are not built
// yet; the list is the promise the challenge makes, not a feature check.
const groups: { title: string; items: Benefit[] }[] = [
  {
    title: "With an account",
    items: [
      { text: "Progress saved across all your devices", included: true },
      { text: "Personal journal", included: true },
      { text: "Certificate of completion", included: true },
      { text: "Email reminders", included: true },
    ],
  },
  {
    title: "Without an account",
    items: [
      { text: "You can still watch the lessons", included: true },
      { text: "Your progress is not saved", included: false },
    ],
  },
]

type AccountBenefitsProps = {
  className?: string
  // The level of the two group headings, to fit the place it is shown in.
  headingLevel?: "h3" | "h4"
}

/**
 * What an account adds, compared with browsing without one. Knows nothing
 * about the viewer and has no actions, so any page can place it next to its
 * own sign-in button.
 */
export function AccountBenefits({
  className,
  headingLevel: Heading = "h3",
}: AccountBenefitsProps) {
  return (
    <div className={cn("flex w-full flex-col gap-5 text-left", className)}>
      <p className="text-muted-foreground">
        Signing up is free and recommended to get the most out of the challenge.
      </p>
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
        {groups.map((group) => (
          <div key={group.title} className="flex flex-col gap-3">
            <Heading className="font-heading text-base font-semibold">
              {group.title}
            </Heading>
            <ul role="list" className="flex flex-col gap-2">
              {group.items.map((item) => (
                <li key={item.text} className="flex items-start gap-2">
                  {item.included ? (
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-primary dark:text-sidebar-primary"
                      aria-hidden="true"
                    />
                  ) : (
                    <X
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    <span className="sr-only">
                      {item.included ? "Included: " : "Not included: "}
                    </span>
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
