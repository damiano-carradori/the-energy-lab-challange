import { createHash } from "node:crypto"
import { describe, expect, it } from "vitest"

import { hashOTP } from "./otp-hash"

describe("hashOTP", () => {
  it("is deterministic for the same code and secret", () => {
    expect(hashOTP("123456", "secret-a")).toBe(hashOTP("123456", "secret-a"))
  })

  it("depends on the secret and the code", () => {
    expect(hashOTP("123456", "secret-a")).not.toBe(
      hashOTP("123456", "secret-b")
    )
    expect(hashOTP("123456", "secret-a")).not.toBe(
      hashOTP("123457", "secret-a")
    )
  })

  it("is not the plain SHA-256 of the code", () => {
    const plain = createHash("sha256").update("123456").digest("base64url")
    expect(hashOTP("123456", "secret-a")).not.toBe(plain)
  })
})
