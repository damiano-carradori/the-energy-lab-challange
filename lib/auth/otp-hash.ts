import { createHmac } from "node:crypto"

// Keyed so the stored value cannot be reversed with a table of all 10^6 codes.
export function hashOTP(otp: string, secret: string): string {
  return createHmac("sha256", secret).update(otp).digest("base64url")
}
