import Link from "next/link"
import { CircleHelp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { challenge } from "@/lib/challenge/content"

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[70px] border-b bg-background/80 backdrop-blur-md">
      <div className="flex h-full items-center justify-between gap-4 px-4">
        <Link
          href="/"
          aria-label={`${challenge.brand} home`}
          className="truncate rounded-md font-heading text-lg font-semibold outline-none focus-visible:ring-3 focus-visible:ring-foreground"
        >
          {challenge.brand}
        </Link>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Help"
            aria-disabled="true"
            title="Coming soon"
          >
            <CircleHelp />
          </Button>
          <Button type="button" aria-disabled="true" title="Coming soon">
            Log in or sign up
          </Button>
        </div>
      </div>
    </header>
  )
}
