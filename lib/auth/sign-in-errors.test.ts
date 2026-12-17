import { describe, expect, it } from "vitest"

import { signInErrorMessage } from "./sign-in-errors"

describe("signInErrorMessage", () => {
  it("reports rate limiting on the email step", () => {
    expect(signInErrorMessage("email", { status: 429 })).toBe(
      "Too many attempts. Wait a minute and try again."
    )
  })

  it("reports rate limiting on the code step", () => {
    expect(
      signInErrorMessage("code", { status: 429, code: "INVALID_OTP" })
    ).toBe("Too many attempts. Wait a minute and try again.")
  })

  it("reports any other email step error as a failed send", () => {
    expect(
      signInErrorMessage("email", { status: 503, code: "SEND_FAILED" })
    ).toBe("We couldn't send the code. Try again.")
    expect(
      signInErrorMessage("email", { status: 400, code: "INVALID_EMAIL" })
    ).toBe("We couldn't send the code. Try again.")
  })

  it("reports an invalid code", () => {
    expect(
      signInErrorMessage("code", { status: 400, code: "INVALID_OTP" })
    ).toBe("That code is not right. Check it and try again.")
  })

  it("reports an expired code", () => {
    expect(
      signInErrorMessage("code", { status: 400, code: "OTP_EXPIRED" })
    ).toBe("That code has expired. Request a new one.")
  })

  it("reports too many wrong attempts", () => {
    expect(
      signInErrorMessage("code", { status: 403, code: "TOO_MANY_ATTEMPTS" })
    ).toBe("Too many wrong attempts. Request a new code.")
  })

  it("reports any other code step error as a failed verification", () => {
    expect(
      signInErrorMessage("code", { status: 500, code: "INTERNAL_SERVER_ERROR" })
    ).toBe("We couldn't verify the code. Try again.")
    expect(signInErrorMessage("code", { status: 400, code: "toString" })).toBe(
      "We couldn't verify the code. Try again."
    )
  })

  it("falls through to the step's generic message without an error", () => {
    expect(signInErrorMessage("email", null)).toBe(
      "We couldn't send the code. Try again."
    )
    expect(signInErrorMessage("email", undefined)).toBe(
      "We couldn't send the code. Try again."
    )
    expect(signInErrorMessage("code", null)).toBe(
      "We couldn't verify the code. Try again."
    )
    expect(signInErrorMessage("code", undefined)).toBe(
      "We couldn't verify the code. Try again."
    )
  })
})
