import "server-only"

import { Resend } from "resend"

import { challenge } from "@/lib/challenge/content"

import { buildSignInEmail } from "./sign-in-email"

export async function sendSignInCode({
  email,
  code,
}: {
  email: string
  code: string
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY is not set: cannot send the sign-in code")
    }
    // Development fallback: no email provider, so print the code instead.
    console.info(`[auth] sign-in code for ${email}: ${code}`)
    return
  }

  const from = process.env.EMAIL_FROM
  if (!from) {
    throw new Error("EMAIL_FROM is not set: cannot send the sign-in code")
  }

  const { subject, text, html } = buildSignInEmail({
    code,
    brand: challenge.brand,
  })
  const { error } = await new Resend(apiKey).emails.send({
    from,
    to: email,
    subject,
    text,
    html,
  })
  if (error) {
    throw new Error(`Resend failed to send the sign-in code: ${error.message}`)
  }
}
