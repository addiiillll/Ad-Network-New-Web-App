"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  ArrowUpRight,
  IndianRupee,
  Eye,
  MousePointer,
  RefreshCw,
  TrendingUp,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { VerificationStatus } from "@/components/VerificationStatus"
import { DashboardLocationPrompt } from "@/components/DashboardLocationPrompt"
import { cn } from "@/lib/utils"

interface PublisherStats {
  totalEarnings: number
  todayEarnings: number
  totalImpressions: number
  todayImpressions: number
  totalClicks: number
  todayClicks: number
  ctr: number
  activeAdSpaces: number
  pendingPayment: number
  adminVerified: boolean
  adminVerifiedAt?: Date | null
  adminNotes?: string | null
}

interface RecentActivity {
  id: string
  type: "impression" | "click" | "earning"
  amount?: number
  timestamp: Date
  adSpaceName: string
}

const emptyStats: PublisherStats = {
  totalEarnings: 0,
  todayEarnings: 0,
  totalImpressions: 0,
  todayImpressions: 0,
  totalClicks: 0,
  todayClicks: 0,
  ctr: 0,
  activeAdSpaces: 0,
  pendingPayment: 0,
  adminVerified: false,
}

export default function PublisherDashboardPage() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<PublisherStats>(emptyStats)
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/publisher/dashboard")

      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
        const activityWithDates = (data.recentActivity || []).map((activity: any) => ({
          ...activity,
          timestamp: new Date(activity.timestamp),
        }))
        setRecentActivity(activityWithDates)
      } else {
        console.error("Failed to fetch publisher dashboard data")
        setStats(emptyStats)
        setRecentActivity([])
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
      toast.error("Failed to load dashboard data")
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount)

  const formatNumber = (num: number) => new Intl.NumberFormat("en-US").format(num)

  const activityMeta = (type: string) => {
    switch (type) {
      case "earning":
        return { icon: IndianRupee, label: "Payout generated" }
      case "click":
        return { icon: MousePointer, label: "Campaign click" }
      default:
        return { icon: Eye, label: "Ad impression" }
    }
  }

  if (!session || session.user.role !== "PUBLISHER") {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-secondary-text">
        Access denied.
      </div>
    )
  }

  const firstName = session?.user?.name?.split(" ")[0] || "there"
  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })

  const kpis = [
    { label: "Total earnings", value: formatCurrency(stats.totalEarnings), sub: `${formatCurrency(stats.todayEarnings)} today`, icon: IndianRupee },
    { label: "Impressions", value: formatNumber(stats.totalImpressions), sub: `${formatNumber(stats.todayImpressions)} today`, icon: Eye },
    { label: "Clicks", value: formatNumber(stats.totalClicks), sub: `${formatNumber(stats.todayClicks)} today`, icon: MousePointer },
    { label: "Overall CTR", value: `${stats.ctr}%`, sub: "Click-through rate", icon: TrendingUp },
  ]

  const earningsRows = [
    ["Today", formatCurrency(stats.todayEarnings)],
    ["Pending payout", formatCurrency(stats.pendingPayment)],
    ["Active ad spaces", formatNumber(stats.activeAdSpaces)],
  ]

  return (
    <div className="space-y-8">
      <DashboardLocationPrompt />

      {/* ── Header ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Publisher · Overview</span>
          <h1 className="mt-2.5 font-display text-3xl font-medium tracking-tight text-primary-text md:text-4xl">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-1.5 text-sm text-secondary-text">
            Tracking {stats.activeAdSpaces} active ad {stats.activeAdSpaces === 1 ? "space" : "spaces"}.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-xs text-muted-text sm:inline">{today}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchDashboardData}
            className="h-9 rounded-full border-border px-4 text-sm font-medium"
          >
            <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </div>

      <VerificationStatus
        adminVerified={stats.adminVerified}
        adminVerifiedAt={stats.adminVerifiedAt}
        adminNotes={stats.adminNotes}
        type="publisher"
      />

      {/* ── KPI grid ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-border bg-surface p-6 transition-colors duration-200 hover:border-brand/40"
            >
              <div className="flex items-center justify-between">
                <span className="eyebrow">{item.label}</span>
                <Icon className="size-4 text-muted-text" />
              </div>
              <p className="mt-5 font-display text-3xl font-semibold tracking-tight text-primary-text">
                {item.value}
              </p>
              <p className="mt-1.5 text-sm text-secondary-text">{item.sub}</p>
            </div>
          )
        })}
      </div>

      {/* ── Content ── */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Activity */}
        <section className="overflow-hidden rounded-2xl border border-border bg-surface lg:col-span-8">
          <header className="flex items-center justify-between border-b border-border px-6 py-5">
            <div>
              <h2 className="font-display text-lg font-medium text-primary-text">Recent activity</h2>
              <p className="mt-0.5 text-xs text-muted-text">
                Events across {stats.activeAdSpaces} ad {stats.activeAdSpaces === 1 ? "space" : "spaces"}
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="h-8 rounded-full px-3 text-xs font-medium text-brand hover:text-brand">
              <Link href="/dashboard/publisher/analytics">View all</Link>
            </Button>
          </header>

          {recentActivity.length > 0 ? (
            <ul>
              {recentActivity.map((activity, idx) => {
                const meta = activityMeta(activity.type)
                const Icon = meta.icon
                return (
                  <li
                    key={activity.id}
                    className={cn(
                      "flex items-center justify-between gap-4 px-6 py-4 transition-colors duration-200 hover:bg-surface-secondary/40",
                      idx !== recentActivity.length - 1 && "border-b border-border"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-brand">
                        <Icon className="size-[18px]" />
                      </span>
                      <div>
                        <p className="text-sm font-medium text-primary-text">{meta.label}</p>
                        <p className="mt-0.5 text-xs text-muted-text">
                          {activity.adSpaceName}
                          {activity.type === "earning" && activity.amount != null
                            ? ` · ${formatCurrency(activity.amount)}`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-muted-text">
                      {activity.timestamp instanceof Date && !isNaN(activity.timestamp.getTime())
                        ? activity.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                        : "—"}
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <span className="eyebrow">No activity yet</span>
              <p className="mt-3 max-w-xs text-sm leading-6 text-secondary-text">
                Live impressions, clicks, and payouts will appear here as traffic flows through your ad spaces.
              </p>
              <Button asChild className="mt-6 h-10 rounded-full px-5 text-sm font-semibold">
                <Link href="/dashboard/publisher/ad-spaces">Set up an ad space</Link>
              </Button>
            </div>
          )}
        </section>

        {/* Side column */}
        <div className="space-y-6 lg:col-span-4">
          {/* Earnings summary */}
          <div className="rounded-2xl border border-border bg-surface p-6">
            <span className="eyebrow">Earnings</span>
            <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-primary-text">
              {formatCurrency(stats.totalEarnings)}
            </p>
            <dl className="mt-6 border-t border-border">
              {earningsRows.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between border-b border-border py-3.5">
                  <dt className="text-sm text-secondary-text">{label}</dt>
                  <dd className="text-sm font-semibold text-primary-text">{value}</dd>
                </div>
              ))}
            </dl>
            <Button asChild variant="outline" className="mt-6 h-11 w-full rounded-full border-border font-medium">
              <Link href="/dashboard/publisher/earnings">
                View earnings
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </div>

          {/* Quick actions */}
          <div className="rounded-2xl border border-border bg-surface p-6">
            <span className="eyebrow">Quick actions</span>
            <div className="mt-4 space-y-3">
              <Button asChild className="h-11 w-full rounded-full text-sm font-semibold">
                <Link href="/dashboard/publisher/ad-spaces">Open ad inventory</Link>
              </Button>
              <Button asChild variant="outline" className="h-11 w-full rounded-full border-border text-sm font-medium">
                <Link href="/dashboard/publisher/settings">Manage settings</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
