import { describe, expect, it } from "vitest"

import { toViewer } from "./viewer-status"

const baseUser = {
  id: "user_1",
  email: "ada@example.com",
  name: "Ada",
}

describe("toViewer", () => {
  it("returns guest without a session", () => {
    expect(toViewer(null)).toEqual({ status: "guest" })
  })

  it("returns onboarding when privacyConsentAt is null", () => {
    expect(toViewer({ user: { ...baseUser, privacyConsentAt: null } })).toEqual(
      { status: "onboarding", user: baseUser }
    )
  })

  it("returns onboarding when privacyConsentAt is missing", () => {
    expect(toViewer({ user: baseUser })).toEqual({
      status: "onboarding",
      user: baseUser,
    })
  })

  it("returns member when privacyConsentAt is a date", () => {
    expect(
      toViewer({
        user: { ...baseUser, privacyConsentAt: new Date("2026-12-14") },
      })
    ).toEqual({ status: "member", user: baseUser })
  })

  it("returns only id, email and name on the user", () => {
    const session = {
      user: {
        ...baseUser,
        privacyConsentAt: new Date("2026-12-14"),
        privacyConsentVersion: "2026-12-14",
        marketingConsentAt: null,
        emailVerified: true,
        image: null,
      },
    }
    const viewer = toViewer(session)
    if (viewer.status === "guest") throw new Error("expected a user")
    expect(Object.keys(viewer.user).sort()).toEqual(["email", "id", "name"])
  })
})
