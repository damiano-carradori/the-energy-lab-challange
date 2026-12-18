import { SignInButton } from "@/components/sign-in/sign-in-button"
import { getViewer } from "@/lib/auth/viewer"

type GuideAccountCtaProps = {
  className?: string
}

/**
 * The button under the account comparison on the "How it works" page. A
 * member already has an account, so it renders nothing for them.
 */
export async function GuideAccountCta({ className }: GuideAccountCtaProps) {
  const viewer = await getViewer()

  if (viewer.status === "guest") {
    return (
      <SignInButton size="lg" className={className}>
        Log in or sign up
      </SignInButton>
    )
  }

  if (viewer.status === "onboarding") {
    return (
      <SignInButton size="lg" step="profile" className={className}>
        Finish sign-up
      </SignInButton>
    )
  }

  return null
}
