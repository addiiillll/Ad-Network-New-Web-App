"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  DollarSign,
  Eye,
  MousePointer,
  TrendingUp,
  Globe,
  Users,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Target
} from "lucide-react"
import { toast } from "sonner"
import { VerificationStatus } from "@/components/VerificationStatus"
import { DashboardLocationPrompt } from "@/components/DashboardLocationPrompt"
import { motion } from "framer-motion"
import Link from "next/link"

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

export default function PublisherDashboardPage() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<PublisherStats>({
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
  })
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

        // Convert timestamp strings to Date objects
        const activityWithDates = (data.recentActivity || []).map((activity: any) => ({
          ...activity,
          timestamp: new Date(activity.timestamp)
        }))
        setRecentActivity(activityWithDates)
      } else {
        // Handle error case - set default values
        console.error("Failed to fetch publisher dashboard data")
        setStats({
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
        })

        setRecentActivity([])
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
      toast.error("Failed to load dashboard data")
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num)
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "earning":
        return <DollarSign className="h-4 w-4 text-green-500" />
      case "click":
        return <MousePointer className="h-4 w-4 text-blue-500" />
      case "impression":
        return <Eye className="h-4 w-4 text-purple-500" />
      default:
        return <TrendingUp className="h-4 w-4" />
    }
  }

  const getChangeIndicator = (current: number, previous: number) => {
    const change = ((current - previous) / previous) * 100
    const isPositive = change > 0

    return (
      <div className={`flex items-center text-sm ${isPositive ? "text-green-600" : "text-red-600"}`}>
        {isPositive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
        {Math.abs(change).toFixed(1)}%
      </div>
    )
  }

  if (!session || session.user.role !== "PUBLISHER") {
    return <div>Access denied</div>
  }
  return (
    <div className="flex-1 space-y-8">
      <DashboardLocationPrompt />

      {/* ── Header Section ────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
              <div className="h-5 w-px bg-border/60 hidden sm:block" />
              <p className="text-xs font-bold text-brand uppercase tracking-[0.2em] hidden sm:block">Overview</p>
            </div>
            <p className="text-muted-foreground text-xs md:text-sm font-medium">
              Welcome back, <span className="text-foreground">{session?.user?.name?.split(' ')[0] || 'User'}</span>. Tracking {stats.activeAdSpaces} active inventory assets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-muted/20 p-1.5 rounded-2xl border border-border/40 backdrop-blur-sm w-fit">
            <div className="flex items-center gap-3 px-3 py-1.5 bg-background/50 rounded-xl border border-border/10 shadow-sm">
              <div className="flex flex-col items-start leading-none gap-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Server</span>
                <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-500">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 px-2 py-1.5 sm:px-3">
              <Calendar className="h-3.5 w-3.5 text-brand" />
              <span className="text-xs sm:text-sm font-bold text-foreground">
                {new Date().toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric"
                })}
              </span>
            </div>

            <Button
              variant="ghost" size="icon"
              className="h-9 w-9 md:h-10 md:w-10 rounded-xl hover:bg-brand/5 hover:text-brand transition-all"
              onClick={fetchDashboardData}
            >
              <TrendingUp className={`h-4 w-4 md:h-4.5 md:w-4.5 ${isLoading ? "animate-pulse" : ""}`} />
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ── Verification Status ────────────────────────────────────── */}
      <VerificationStatus
        adminVerified={stats.adminVerified}
        adminVerifiedAt={stats.adminVerifiedAt}
        adminNotes={stats.adminNotes}
        type="publisher"
      />

      {/* ── Premium Stats Grid ──────────────────────────────────────── */}
      <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Earnings", value: formatCurrency(stats.totalEarnings), sub: `Today: ${formatCurrency(stats.todayEarnings)}`, icon: DollarSign, trend: "+12.5%" },
          { label: "Impressions", value: formatNumber(stats.totalImpressions), sub: `Today: ${formatNumber(stats.todayImpressions)}`, icon: Eye, trend: "+8.2%" },
          { label: "Clicks", value: formatNumber(stats.totalClicks), sub: `Today: ${formatNumber(stats.todayClicks)}`, icon: MousePointer, trend: "+14.1%" },
          { label: "Overall CTR", value: `${stats.ctr}%`, sub: "Click-through rate", icon: TrendingUp, trend: "+5.4%" },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 + (i * 0.05) }}
            className="group relative"
          >
            <Card className="h-full border-border/40 bg-card/40 backdrop-blur-md rounded-2xl p-5 md:p-6 transition-all duration-300 hover:border-brand/40 hover:shadow-2xl hover:shadow-brand/5">
              <div className="absolute top-5 right-5 h-9 w-9 md:h-10 md:w-10 rounded-xl bg-brand/5 border border-brand/10 flex items-center justify-center text-brand group-hover:bg-brand group-hover:text-white group-hover:scale-110 transition-all duration-300">
                <item.icon className="h-4.5 w-4.5 md:h-5 md:w-5" />
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/70">{item.label}</p>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">{item.value}</h3>
                    <span className="text-[9px] font-black text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                      {item.trend}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border/30">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-muted-foreground">{item.sub}</p>
                    <div className="flex h-1 w-10 md:w-12 rounded-full bg-muted/40 overflow-hidden">
                      <div className="h-full bg-brand rounded-full w-2/3" />
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* ── Content Sections ────────────────────────────────────────── */}
      <div className="grid gap-6 md:gap-8 lg:grid-cols-12 items-start">

        {/* Activity Feed — Premium List */}
        <Card className="lg:col-span-8 border-border/40 bg-card/30 backdrop-blur-sm rounded-2xl overflow-hidden shadow-sm">
          <div className="flex items-center justify-between p-5 md:p-7 border-b border-border/40 bg-muted/20">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-brand/10 flex items-center justify-center text-brand">
                <Zap className="h-4.5 w-4.5 fill-brand" />
              </div>
              <div>
                <h2 className="text-base md:text-lg font-bold text-foreground leading-tight">Sync Activity</h2>
                <p className="text-[10px] md:text-xs text-muted-foreground font-medium">Monitoring events across {stats.activeAdSpaces} ad spaces</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="h-8 md:h-9 px-3 md:px-4 rounded-lg text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand hover:bg-brand/5 hover:text-brand">
              History
            </Button>
          </div>
          <div className="p-0">
            {recentActivity.length > 0 ? (
              <div className="flex flex-col">
                {recentActivity.map((activity, idx) => (
                  <div key={activity.id}
                    className={`flex items-center justify-between p-5 md:p-6 transition-all duration-200 hover:bg-muted/30 group ${idx !== recentActivity.length - 1 ? "border-b border-border/20" : ""}`}>
                    <div className="flex items-center gap-4 md:gap-5">
                      <div className="h-10 w-10 md:h-11 md:w-11 rounded-xl border border-border/40 bg-background flex items-center justify-center shadow-sm group-hover:border-brand/30 transition-colors">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 md:gap-2 mb-0.5">
                          <p className="text-xs md:text-sm font-bold text-foreground">
                            {activity.type === "earning" ? `Payout Generated` : activity.type === "click" ? "Campaign Click" : "Inventory Impression"}
                          </p>
                          <div className="h-1 w-1 rounded-full bg-border hidden sm:block" />
                          <span className="text-[9px] md:text-[10px] font-black uppercase text-brand/80">{activity.type}</span>
                        </div>
                        <p className="text-[10px] md:text-xs text-muted-foreground font-medium">
                          {activity.adSpaceName} <span className="mx-1">•</span> {activity.type === "earning" ? formatCurrency(activity.amount!) : "System verified"}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="text-[9px] md:text-[10px] font-bold text-muted-foreground uppercase">
                        {activity.timestamp instanceof Date && !isNaN(activity.timestamp.getTime())
                          ? activity.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
                          : '00:00 AM'}
                      </span>
                      <div className="h-1.5 w-1.5 rounded-full bg-brand/40 shadow-[0_0_8px_var(--brand)]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-16 md:py-24 flex flex-col items-center justify-center text-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative mb-6"
                >
                  <div className="absolute inset-0 bg-brand/10 blur-3xl rounded-full opacity-40" />
                  <img
                    src="/dashboard_empty_state_illustration_1773046654383.png"
                    alt="No Activity"
                    className="h-32 w-32 md:h-40 md:w-40 object-contain relative z-10 drop-shadow-2xl opacity-80"
                  />
                </motion.div>
                <p className="font-black text-foreground text-sm uppercase tracking-widest mb-1.5">Awaiting Engine Signal</p>
                <p className="text-[11px] text-muted-foreground font-medium max-w-[240px]">Live activity and revenue events will materialize here as traffic flows through your ad spaces.</p>
              </div>
            )}
          </div>
        </Card>

        {/* Sidebar Cards */}
        <div className="lg:col-span-4 space-y-6 md:space-y-8">

          {/* Revenue Performance Card */}
          <Card className="border-border/40 bg-[#4f46e5]/[0.02] rounded-2xl p-6 md:p-7 shadow-sm overflow-hidden relative group">
            <div className="absolute top-0 right-0 h-32 w-32 md:h-40 md:w-40 bg-brand/10 blur-[60px] md:blur-[80px] rounded-full -mr-16 md:-mr-20 -mt-16 md:-mt-20 group-hover:bg-brand/15 transition-colors" />

            <div className="relative z-10 space-y-6 md:space-y-7">
              <div className="flex items-center justify-between">
                <h2 className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground">Growth Goal</h2>
                <div className="h-2 w-2 rounded-full bg-brand animate-pulse" />
              </div>

              <div className="space-y-2">
                <div className="flex items-end justify-between">
                  <div className="flex flex-col">
                    <span className="text-3xl md:text-[44px] font-black text-foreground tracking-tighter leading-none">78<span className="text-xl md:text-2xl ml-0.5 text-brand">%</span></span>
                    <span className="text-[9px] md:text-[10px] font-black text-brand uppercase tracking-widest mt-1">Platform Pacing</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] md:text-xs font-bold text-muted-foreground block mb-0.5 md:mb-1">Target $1,600</span>
                    <span className="text-xs md:text-sm font-black text-foreground">{formatCurrency(stats.totalEarnings)}</span>
                  </div>
                </div>
                <div className="relative h-2 md:h-3 w-full bg-muted/40 rounded-full overflow-hidden border border-border/30">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "78%" }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-brand to-brand-light rounded-full shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4">
                <div className="p-3 md:p-4 rounded-xl bg-background/50 border border-border/40 backdrop-blur-sm">
                  <p className="text-[9px] md:text-[10px] font-bold text-muted-foreground uppercase mb-1">Active Assets</p>
                  <p className="text-lg md:text-xl font-bold text-foreground">{stats.activeAdSpaces}</p>
                </div>
                <div className="p-3 md:p-4 rounded-xl bg-background/50 border border-border/40 backdrop-blur-sm">
                  <p className="text-[9px] md:text-[10px] font-bold text-muted-foreground uppercase mb-1">ROI Score</p>
                  <p className="text-lg md:text-xl font-bold text-emerald-500">9.4</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Action Hub */}
          <Card className="border-border/40 bg-card/40 backdrop-blur-md rounded-2xl p-6 md:p-7 shadow-sm">
            <h2 className="text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-foreground mb-5 md:mb-6 flex items-center gap-2">
              <Zap className="h-4 w-4 text-brand fill-brand" />
              Inventory Hub
            </h2>
            <div className="space-y-3">
              <Button className="w-full h-11 md:h-13 rounded-xl text-xs md:text-sm font-bold bg-brand hover:bg-brand-light shadow-xl shadow-brand/20 transition-all border-none" asChild>
                <Link href="/dashboard/publisher/ad-spaces">Open Ad Inventory</Link>
              </Button>
              <Button variant="outline" className="w-full h-11 md:h-13 rounded-xl text-xs md:text-sm font-bold bg-background/50 border-border/60 hover:border-brand/40 hover:text-brand transition-all" asChild>
                <Link href="/dashboard/publisher/earnings">Financial Payouts</Link>
              </Button>
            </div>
            <p className="text-center text-[9px] font-bold text-muted-foreground/60 mt-5 md:mt-6 uppercase tracking-widest">
              Secured by AdNet Enterprise
            </p>
          </Card>

        </div>
      </div>
    </div>
  )
}
