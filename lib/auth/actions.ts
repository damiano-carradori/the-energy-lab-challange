"use server"

import "server-only"

import { and, eq, isNull } from "drizzle-orm"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { PRIVACY_CONSENT_VERSION } from "@/lib/auth/consent"
import {
  parseSignUpProfile,
  type SignUpProfileError,
  type SignUpProfileInput,
} from "@/lib/auth/profile"
import { db } from "@/lib/db"
import { user } from "@/lib/db/schema"

export type CompleteSignUpResult =
  { ok: true } | { ok: false; error: "unauthenticated" | SignUpProfileError }

// Saves the name and consent of the signed-in user. A server action is a
// public endpoint: the user comes from the session, never from the input, and
// the input is checked as if it could be anything.
export async function completeSignUp(
  input: SignUpProfileInput
): Promise<CompleteSignUpResult> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return { ok: false, error: "unauthenticated" }

  const profile = parseSignUpProfile(input)
  if (!profile.ok) return { ok: false, error: profile.error }

  // The first consent is never overwritten.
  if (session.user.privacyConsentAt) return { ok: true }

  const now = new Date()
  await db
    .update(user)
    .set({
      name: profile.value.name,
      privacyConsentAt: now,
      privacyConsentVersion: PRIVACY_CONSENT_VERSION,
      marketingConsentAt: profile.value.marketingConsent ? now : null,
      updatedAt: now,
    })
    // `privacyConsentAt is null` again, so two concurrent submits cannot both
    // write.
    .where(and(eq(user.id, session.user.id), isNull(user.privacyConsentAt)))

  return { ok: true }
}
