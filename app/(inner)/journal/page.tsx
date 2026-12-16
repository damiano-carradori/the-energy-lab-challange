import type { Metadata } from "next"
import { BookOpen } from "lucide-react"

import { AccountBenefits } from "@/components/account-benefits"
import { SignInButton } from "@/components/sign-in/sign-in-button"
import { Card, CardContent } from "@/components/ui/card"
import { getViewer } from "@/lib/auth/viewer"

export const metadata: Metadata = {
  title: "Journal",
}

export default async function JournalPage() {
  const viewer = await getViewer()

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
          {viewer.status === "guest" && (
            <>
              <h2 className="font-heading text-xl font-semibold">
                Log in to see your Journal
              </h2>
              <AccountBenefits />
              <SignInButton size="lg">Log in to continue</SignInButton>
            </>
          )}
          {viewer.status === "onboarding" && (
            <>
              <h2 className="font-heading text-xl font-semibold">
                Finish signing up to see your Journal
              </h2>
              <p className="max-w-sm text-muted-foreground">
                Add your name and confirm your consent to start using your
                journal.
              </p>
              <SignInButton size="lg" step="profile">
                Finish sign-up
              </SignInButton>
            </>
          )}
          {viewer.status === "member" && (
            <>
              <h2 className="font-heading text-xl font-semibold">
                Your journal is empty
              </h2>
              <p className="max-w-sm text-muted-foreground">
                Reflections you save during the challenge will appear here.
                Journal entries are coming soon.
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
