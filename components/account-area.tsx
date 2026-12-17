import { AccountMenu } from "@/components/account-menu"
import { SignInButton } from "@/components/sign-in/sign-in-button"
import { getViewer } from "@/lib/auth/viewer"

export async function AccountArea() {
  const viewer = await getViewer()

  if (viewer.status === "guest") {
    return <SignInButton>Log in or sign up</SignInButton>
  }

  if (viewer.status === "onboarding") {
    return <SignInButton step="profile">Finish sign-up</SignInButton>
  }

  const { name, email } = viewer.user
  return <AccountMenu user={{ name, email }} />
}
