import { Metadata } from "next"
import PacingDashboard from "@/components/publisher/PacingDashboard"

export const metadata: Metadata = {
  title: "Revenue Pacing Dashboard - Publisher",
  description: "Optimize your ad space performance and revenue with intelligent pacing",
}

export default function PublisherPacingPage() {
  return <PacingDashboard />
}
