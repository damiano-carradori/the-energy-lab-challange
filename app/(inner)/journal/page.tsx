import type { Metadata } from "next"
import { BookOpen } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Journal",
}

export default function JournalPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 px-4 py-10">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <BookOpen className="size-8" aria-hidden="true" />
        </div>
        <h1 className="font-heading text-3xl font-semibold">Your Journal</h1>
      </div>
      <Card className="w-full max-w-xl">
        <CardContent className="flex flex-col items-center gap-4 py-6 text-center">
          <BookOpen
            className="size-12 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="font-heading text-xl font-semibold">
            Log in to see your Journal
          </h2>
          <p className="max-w-sm text-muted-foreground">
            Sign up or log in to save your personal reflections and read your
            journal.
          </p>
          <Button
            type="button"
            size="lg"
            aria-disabled="true"
            title="Coming soon"
          >
            Log in to continue
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
