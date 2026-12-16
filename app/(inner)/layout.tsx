import { Suspense } from "react"

import { GuestBarGate } from "@/components/guest-bar-gate"

export default function InnerLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <GuestBarGate />
      </Suspense>
    </>
  )
}
