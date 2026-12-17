import { describe, expect, it } from "vitest"

import { buildSignInEmail } from "./sign-in-email"

describe("buildSignInEmail", () => {
  const email = buildSignInEmail({ code: "123456", brand: "The Energy Lab" })

  it("puts the code and the brand in the subject", () => {
    expect(email.subject).toBe("123456 is your The Energy Lab sign-in code")
  })

  it("includes the code and the expiry line in text and HTML", () => {
    for (const body of [email.text, email.html]) {
      expect(body).toContain("123456")
      expect(body).toContain("This code expires in 5 minutes.")
      expect(body).toContain(
        "If you did not ask for it, you can ignore this email."
      )
    }
  })

  it("puts the code on its own line in the text", () => {
    expect(email.text.split("\n")).toContain("123456")
  })

  it("escapes the brand in the HTML and leaves it as is in the text", () => {
    const { text, html } = buildSignInEmail({
      code: "123456",
      brand: "Fish & <Chips>",
    })
    expect(html).toContain("Fish &amp; &lt;Chips&gt;")
    expect(html).not.toContain("<Chips>")
    expect(text).toContain("Fish & <Chips>")
  })
})
