import { EMAIL_OTP_ERROR_CODES } from "better-auth/client/plugins"

export type SignInErrorStep = "email" | "code"

export type SignInError = { status?: number; code?: string } | null | undefined

const TOO_MANY_REQUESTS = "Too many attempts. Wait a minute and try again."

const CODE_MESSAGES: Record<string, string> = {
  [EMAIL_OTP_ERROR_CODES.INVALID_OTP.code]:
    "That code is not right. Check it and try again.",
  [EMAIL_OTP_ERROR_CODES.OTP_EXPIRED.code]:
    "That code has expired. Request a new one.",
  [EMAIL_OTP_ERROR_CODES.TOO_MANY_ATTEMPTS.code]:
    "Too many wrong attempts. Request a new code.",
}

// Maps a Better Auth client error to the message the sign-in dialog shows.
export function signInErrorMessage(
  step: SignInErrorStep,
  error: SignInError
): string {
  if (error?.status === 429) return TOO_MANY_REQUESTS

  if (step === "email") return "We couldn't send the code. Try again."

  const code = error?.code
  if (code && Object.hasOwn(CODE_MESSAGES, code)) return CODE_MESSAGES[code]

  return "We couldn't verify the code. Try again."
}
