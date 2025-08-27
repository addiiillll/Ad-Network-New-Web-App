import { Metadata } from "next"
import ClickTrackingMonitor from "@/components/tracking/ClickTrackingMonitor"

export const metadata: Metadata = {
  title: "Click Tracking Monitor - Admin",
  description: "Monitor real-time click fraud detection and revenue tracking",
}

export default function AdminTrackingPage() {
  return <ClickTrackingMonitor />
}
