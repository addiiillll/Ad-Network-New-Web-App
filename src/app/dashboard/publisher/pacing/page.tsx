import { Metadata } from "next"
import PacingDashboard from "@/components/publisher/PacingDashboard"

export const metadata: Metadata = {
  title: "Revenue Pacing Dashboard - Publisher",
  description: "How your ad spaces are earning against your targets",
}

export default function PublisherPacingPage() {
  return <PacingDashboard />
}
