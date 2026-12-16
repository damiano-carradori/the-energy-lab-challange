export const NAME_MAX_LENGTH = 80

export type SignUpProfileInput = {
  name: string
  privacyConsent: boolean
  marketingConsent: boolean
}

export type SignUpProfileError = "invalid_name" | "consent_required"

// Checks the answers of the sign-up step. The input may come straight from a
// request, so nothing about its shape is assumed.
export function parseSignUpProfile(
  input: SignUpProfileInput
):
  | { ok: true; value: { name: string; marketingConsent: boolean } }
  | { ok: false; error: SignUpProfileError } {
  const fields: Partial<Record<keyof SignUpProfileInput, unknown>> =
    typeof input === "object" && input !== null ? input : {}

  const name =
    typeof fields.name === "string"
      ? fields.name.trim().replace(/\s+/g, " ")
      : ""
  if (name.length < 1 || name.length > NAME_MAX_LENGTH) {
    return { ok: false, error: "invalid_name" }
  }

  if (fields.privacyConsent !== true) {
    return { ok: false, error: "consent_required" }
  }

  return {
    ok: true,
    value: { name, marketingConsent: fields.marketingConsent === true },
  }
}
