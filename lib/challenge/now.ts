import { connection } from "next/server"

/**
 * The current instant for schedule decisions, evaluated per request.
 *
 * Awaiting `connection()` keeps pages that call this from being prerendered
 * with the build time frozen in. Outside production, `CHALLENGE_NOW` (any
 * string `Date` can parse) overrides the clock to preview locked and
 * unlocked states.
 */
export async function getNow(): Promise<Date> {
  await connection()

  const override = process.env.CHALLENGE_NOW
  if (process.env.NODE_ENV !== "production" && override) {
    const date = new Date(override)
    if (!Number.isNaN(date.getTime())) return date
  }

  return new Date()
}
