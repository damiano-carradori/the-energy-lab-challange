import { challenge } from "@/lib/challenge/content"

const linkClassName =
  "inline-flex min-h-11 items-center rounded-md px-2 underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-foreground"

export function SiteFooter() {
  const { copyright, company, privacyUrl, cookieUrl } = challenge.footer

  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-1 px-4 py-8 text-center text-sm">
        <p>{copyright}</p>
        <p className="text-xs text-muted-foreground">{company}</p>
        <nav
          aria-label="Legal"
          className="mt-2 flex flex-wrap items-center justify-center gap-x-4 text-muted-foreground"
        >
          <a href={privacyUrl} className={linkClassName}>
            Privacy Policy
          </a>
          <a href={cookieUrl} className={linkClassName}>
            Cookie Policy
          </a>
        </nav>
      </div>
    </footer>
  )
}
