import { GuestBar } from "@/components/guest-bar"

export default function InnerLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      {children}
      <GuestBar />
    </>
  )
}
