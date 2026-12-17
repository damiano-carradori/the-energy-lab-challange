import { describe, expect, it } from "vitest"

import { parseSignUpProfile, type SignUpProfileInput } from "./profile"

const valid: SignUpProfileInput = {
  name: "Ada Lovelace",
  privacyConsent: true,
  marketingConsent: false,
}

describe("parseSignUpProfile", () => {
  it("returns the trimmed, whitespace-collapsed name and the marketing flag", () => {
    expect(
      parseSignUpProfile({
        name: "  Ada \t  Lovelace \n ",
        privacyConsent: true,
        marketingConsent: true,
      })
    ).toEqual({
      ok: true,
      value: { name: "Ada Lovelace", marketingConsent: true },
    })
    expect(parseSignUpProfile(valid)).toEqual({
      ok: true,
      value: { name: "Ada Lovelace", marketingConsent: false },
    })
  })

  it("rejects an empty or whitespace-only name", () => {
    expect(parseSignUpProfile({ ...valid, name: "" })).toEqual({
      ok: false,
      error: "invalid_name",
    })
    expect(parseSignUpProfile({ ...valid, name: " \t\n " })).toEqual({
      ok: false,
      error: "invalid_name",
    })
  })

  it("accepts an 80-character name and rejects an 81-character one", () => {
    expect(parseSignUpProfile({ ...valid, name: "a".repeat(80) })).toEqual({
      ok: true,
      value: { name: "a".repeat(80), marketingConsent: false },
    })
    expect(parseSignUpProfile({ ...valid, name: "a".repeat(81) })).toEqual({
      ok: false,
      error: "invalid_name",
    })
  })

  it("requires the privacy consent", () => {
    expect(parseSignUpProfile({ ...valid, privacyConsent: false })).toEqual({
      ok: false,
      error: "consent_required",
    })
  })

  it("checks the name before the consent", () => {
    expect(
      parseSignUpProfile({ ...valid, name: " ", privacyConsent: false })
    ).toEqual({ ok: false, error: "invalid_name" })
  })

  it("accepts only `true` as the privacy consent", () => {
    for (const privacyConsent of ["true", 1]) {
      expect(
        parseSignUpProfile({
          ...valid,
          privacyConsent,
        } as unknown as SignUpProfileInput)
      ).toEqual({ ok: false, error: "consent_required" })
    }
  })

  it("treats a missing or malformed input as an invalid name", () => {
    for (const input of [null, undefined, "Ada", { name: 42 }]) {
      expect(
        parseSignUpProfile(input as unknown as SignUpProfileInput)
      ).toEqual({ ok: false, error: "invalid_name" })
    }
  })

  it("opts in to marketing only for `true`", () => {
    expect(
      parseSignUpProfile({
        ...valid,
        marketingConsent: "true",
      } as unknown as SignUpProfileInput)
    ).toEqual({
      ok: true,
      value: { name: "Ada Lovelace", marketingConsent: false },
    })
  })
})
