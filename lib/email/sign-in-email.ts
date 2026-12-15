export type SignInEmail = { subject: string; text: string; html: string }

const EXPIRY_LINE = "This code expires in 5 minutes."
const IGNORE_LINE = "If you did not ask for it, you can ignore this email."

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function buildSignInEmail({
  code,
  brand,
}: {
  code: string
  brand: string
}): SignInEmail {
  const subject = `${code} is your ${brand} sign-in code`

  const text = [
    `Your ${brand} sign-in code:`,
    "",
    code,
    "",
    EXPIRY_LINE,
    IGNORE_LINE,
  ].join("\n")

  const safeBrand = escapeHtml(brand)
  const safeCode = escapeHtml(code)
  const html = [
    `<div style="font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; color: #111; line-height: 1.5;">`,
    `<p style="margin: 0 0 16px;">Your ${safeBrand} sign-in code:</p>`,
    `<p style="margin: 0 0 16px; font-size: 32px; font-weight: 700; letter-spacing: 6px;">${safeCode}</p>`,
    `<p style="margin: 0 0 8px;">${EXPIRY_LINE}</p>`,
    `<p style="margin: 0; color: #555;">${IGNORE_LINE}</p>`,
    `</div>`,
  ].join("\n")

  return { subject, text, html }
}
