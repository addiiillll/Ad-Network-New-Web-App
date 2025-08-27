import { Metadata } from "next"
import FrequencyDashboard from "@/components/advertiser/FrequencyDashboard"

export const metadata: Metadata = {
  title: "Frequency Management - Advertiser",
  description: "Control how often your ads are shown to the same users",
}

export default function AdvertiserFrequencyPage() {
  return <FrequencyDashboard />
}
