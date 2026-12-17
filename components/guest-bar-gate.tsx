import { GuestBar } from "@/components/guest-bar"
import { getViewer } from "@/lib/auth/viewer"

export async function GuestBarGate() {
  const viewer = await getViewer()
  if (viewer.status === "member") return null
  return <GuestBar mode={viewer.status} />
}
