import "server-only"

import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { nextCookies } from "better-auth/next-js"
import { emailOTP } from "better-auth/plugins/email-otp"

import { hashOTP } from "@/lib/auth/otp-hash"
import { db } from "@/lib/db"
import * as schema from "@/lib/db/schema"
import { sendSignInCode } from "@/lib/email/send-sign-in-code"

// Relies on better-auth 1.7 internals: an error thrown by
// `sendVerificationOTP` is logged and swallowed (the endpoint still answers
// 200), and the callback's `ctx.context` is the same per-request object that
// `hooks.after` receives. A failed send marks that object here, and the after
// hook turns the response into an error.
const failedSends = new WeakSet<object>()

// `baseURL` and `secret` come from BETTER_AUTH_URL and BETTER_AUTH_SECRET.
export const auth = betterAuth({
  disabledPaths: ["/update-user"], // the name is only set by our own server code
  database: drizzleAdapter(db, { provider: "pg", schema }),
  user: {
    // Written only by our own server code (`input: false` keeps them out of
    // every Better Auth endpoint), returned on the session.
    additionalFields: {
      privacyConsentAt: { type: "date", required: false, input: false },
      privacyConsentVersion: { type: "string", required: false, input: false },
      marketingConsentAt: { type: "date", required: false, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days: covers the whole challenge
    // The stored session is extended at most once a day. The cookie is not:
    // pages read the session while rendering, where cookies cannot be set, so
    // a sign-in lasts 30 days from the moment it happened. The exceptions are
    // the requests that read the session where cookies can be set: the
    // consent step's server action, and direct calls to Better Auth's
    // endpoints that read the session (`/get-session`, `/list-accounts` and
    // the like), which the app never makes. They re-issue the cookie, but
    // only when the stored session was last extended a day or more earlier.
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    // In-memory counters do nothing on serverless, where requests may hit
    // fresh instances.
    storage: "database",
    customRules: {
      "/email-otp/send-verification-otp": { window: 60, max: 3 },
      "/sign-in/email-otp": { window: 60, max: 5 },
    },
  },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (failedSends.has(ctx.context)) {
        throw new APIError("SERVICE_UNAVAILABLE", {
          code: "SEND_FAILED",
          message: "Could not send the sign-in code",
        })
      }
    }),
  },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 3,
      storeOTP: {
        async hash(otp) {
          const secret = process.env.BETTER_AUTH_SECRET
          if (!secret) throw new Error("BETTER_AUTH_SECRET is not set")
          return hashOTP(otp, secret)
        },
      },
      // Awaited on purpose: every address gets a code, so there is nothing to
      // leak through timing, and the dialog can report a failed send.
      async sendVerificationOTP({ email, otp, type }, ctx) {
        // Thrown outside the `try` on purpose, so it is not reported as a
        // failed send: Better Auth only reaches this callback for other types
        // when the address has an account, and a different answer would
        // reveal which addresses are registered.
        if (type !== "sign-in") {
          throw new Error(`Unsupported email OTP type: ${type}`)
        }
        try {
          await sendSignInCode({ email, code: otp })
        } catch (error) {
          if (ctx) failedSends.add(ctx.context)
          throw error
        }
      },
    }),
    nextCookies(), // must stay last
  ],
})
