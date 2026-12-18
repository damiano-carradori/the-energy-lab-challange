import type { Metadata } from "next"
import { Fraunces, Geist_Mono, Hanken_Grotesk } from "next/font/google"

import "./globals.css"
import { SiteFooter } from "@/components/site-footer"
import { SignInProvider } from "@/components/sign-in/sign-in-provider"
import { SiteHeader } from "@/components/site-header"
import { ThemeProvider } from "@/components/theme-provider"
import { challenge } from "@/lib/challenge/content"
import { cn } from "@/lib/utils"

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-heading",
})

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: {
    default: challenge.title,
    template: `%s | ${challenge.title}`,
  },
  description: challenge.description,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "scroll-pt-[70px] antialiased has-data-[slot=guest-bar]:scroll-pb-24",
        fontMono.variable,
        "font-sans",
        hankenGrotesk.variable,
        fraunces.variable
      )}
    >
      <body>
        <ThemeProvider>
          {/* The guest bar is fixed to the bottom on inner routes; pad the
              page end so the footer can scroll clear of it. */}
          <SignInProvider
            brand={challenge.brand}
            privacyUrl={challenge.footer.privacyUrl}
          >
            <div className="flex min-h-svh flex-col has-data-[slot=guest-bar]:pb-24">
              <SiteHeader />
              <main className="flex-1 pt-[70px]">{children}</main>
              <SiteFooter />
            </div>
          </SignInProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
