export type ViewerUser = { id: string; email: string; name: string }

export type Viewer =
  | { status: "guest" }
  | { status: "onboarding"; user: ViewerUser } // code verified, consent step not completed
  | { status: "member"; user: ViewerUser }

type SessionLike = {
  user: {
    id: string
    email: string
    name: string
    privacyConsentAt?: Date | null
  }
} | null

export function toViewer(session: SessionLike): Viewer {
  if (!session) return { status: "guest" }

  const { id, email, name, privacyConsentAt } = session.user
  const user: ViewerUser = { id, email, name }

  return privacyConsentAt
    ? { status: "member", user }
    : { status: "onboarding", user }
}
