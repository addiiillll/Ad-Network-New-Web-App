import { Metadata } from "next"
import PacingDashboard from "@/components/advertiser/PacingDashboard"

export const metadata: Metadata = {
  title: "Pacing Dashboard - Advertiser",
  description: "Monitor and optimize your campaign performance with intelligent pacing",
}

export default function AdvertiserPacingPage() {
  return <PacingDashboard />
}
