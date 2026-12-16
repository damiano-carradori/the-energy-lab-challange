import { GuestBar } from "@/components/guest-bar"
import { getViewer } from "@/lib/auth/viewer"

export async function GuestBarGate() {
  const viewer = await getViewer()
  return viewer.status === "guest" ? <GuestBar /> : null
}
