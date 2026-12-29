import { Metadata } from "next"
import PacingDashboard from "@/components/advertiser/PacingDashboard"

export const metadata: Metadata = {
  title: "Pacing Dashboard - Advertiser",
  description: "How fast each campaign is spending its budget",
}

export default function AdvertiserPacingPage() {
  return <PacingDashboard />
}
