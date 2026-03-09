"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

import {
  DollarSign,
  Eye,
  MousePointer,
  TrendingUp,
  Megaphone,
  Target,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  Plus,
  Play,
  Pause,
  BarChart3
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { AdvertiserStats, Campaign } from "@/lib/types"
import { VerificationStatus } from "@/components/VerificationStatus"
import { DashboardLocationPrompt } from "@/components/DashboardLocationPrompt"

export default function AdvertiserDashboardPage() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<AdvertiserStats>({
    totalSpent: 0,
    todaySpent: 0,
    totalImpressions: 0,
    todayImpressions: 0,
    totalClicks: 0,
    todayClicks: 0,
    ctr: 0,
    activeCampaigns: 0,
    remainingBudget: 0,
    conversions: 0,
    costPerConversion: 0,
    adminVerified: false,
    adminVerifiedAt: null,
    adminNotes: null,
  })
  const [recentCampaigns, setRecentCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)

      // Fetch dashboard data from API
      const response = await fetch("/api/advertiser/dashboard")

      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data")
      }

      const data = await response.json()

      setStats(data.stats)
      setRecentCampaigns(data.recentCampaigns || [])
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-green-100 text-green-800"><Play className="w-3 h-3 mr-1" />Active</Badge>
      case "PAUSED":
        return <Badge className="bg-yellow-100 text-yellow-800"><Pause className="w-3 h-3 mr-1" />Paused</Badge>
      case "DRAFT":
        return <Badge variant="secondary">Draft</Badge>
      case "COMPLETED":
        return <Badge className="bg-blue-100 text-blue-800">Completed</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  if (!session || session.user.role !== "ADVERTISER") {
    return <div>Access denied</div>
  }

  return (
    <div className="flex-1 space-y-8 p-0">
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
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Campaign Hub</h1>
              <div className="h-5 w-px bg-border/60 hidden sm:block" />
              <p className="text-xs font-bold text-brand uppercase tracking-[0.2em] hidden sm:block">Overview</p>
            </div>
            <p className="text-muted-foreground text-xs md:text-sm font-medium border-none">
              Welcome back, <span className="text-foreground">{session?.user?.name?.split(' ')[0] || 'Advertiser'}</span>. Monitoring {stats.activeCampaigns} active marketing directives.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-muted/20 p-1.5 rounded-2xl border border-border/40 backdrop-blur-sm w-fit">
            <div className="flex items-center gap-2 px-3 py-1.5">
              <Calendar className="h-3.5 w-3.5 text-brand" />
              <span className="text-xs sm:text-sm font-semibold text-foreground">
                {new Date().toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric"
                })}
              </span>
            </div>

            <Button
              variant="ghost" size="icon"
              className="h-9 w-9 md:h-10 md:w-10 rounded-xl hover:bg-brand/5 hover:text-brand transition-all border-none"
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
        type="advertiser"
      />

      {/* ── Premium Stats Grid ──────────────────────────────────────── */}
      <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Investment", value: formatCurrency(stats.totalSpent), sub: `Today: ${formatCurrency(stats.todaySpent)}`, icon: DollarSign, trend: "+12.2%" },
          { label: "Market Reach", value: formatNumber(stats.totalImpressions), sub: `Today: ${formatNumber(stats.todayImpressions)}`, icon: Eye, trend: "+8.5%" },
          { label: "Engagement", value: formatNumber(stats.totalClicks), sub: `Today: ${formatNumber(stats.todayClicks)}`, icon: MousePointer, trend: "+14.8%" },
          { label: "Effective CTR", value: `${stats.ctr}%`, sub: "Click-through rate", icon: Target, trend: "+5.1%" },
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
                    <span className="text-[9px] font-semibold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                      {item.trend}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border/30">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-muted-foreground">{item.sub}</p>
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

        {/* Recent Campaigns List */}
        <Card className="lg:col-span-8 border-border/40 bg-card/30 backdrop-blur-sm rounded-3xl overflow-hidden shadow-sm">
          <div className="flex items-center justify-between p-5 md:p-7 border-b border-border/40 bg-muted/20">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-brand/10 flex items-center justify-center text-brand">
                <Megaphone className="h-4.5 w-4.5 fill-brand" />
              </div>
              <div>
                <h2 className="text-base md:text-lg font-bold text-foreground leading-tight">Active Campaigns</h2>
                <p className="text-[10px] md:text-xs text-muted-foreground font-medium">Real-time performance across {stats.activeCampaigns} initiatives</p>
              </div>
            </div>
            <Link href="/dashboard/advertiser/campaigns/create">
              <Button size="sm" className="h-9 px-4 rounded-xl bg-brand font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-brand/20 hover:scale-[1.02] transition-all border-none">
                <Plus className="mr-2 h-3.5 w-3.5" />
                New Campaign
              </Button>
            </Link>
          </div>

          <div className="p-0">
            {recentCampaigns.length > 0 ? (
              <div className="flex flex-col">
                {recentCampaigns.map((campaign, idx) => (
                  <div key={campaign.id}
                    className={`flex items-center justify-between p-5 md:p-6 transition-all duration-200 hover:bg-muted/30 group ${idx !== recentCampaigns.length - 1 ? "border-b border-border/20" : ""}`}>
                    <div className="flex items-center gap-4 md:gap-5">
                      <div className="h-10 w-10 md:h-11 md:w-11 rounded-xl border border-border/40 bg-background flex items-center justify-center shadow-sm group-hover:border-brand/30 transition-colors">
                        <BarChart3 className="h-4 w-4 text-brand" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 md:gap-2 mb-0.5">
                          <p className="text-xs md:text-sm font-bold text-foreground">{campaign.name}</p>
                          <div className="h-1 w-1 rounded-full bg-border hidden sm:block" />
                          <span className="text-[9px] md:text-[10px] font-bold uppercase text-brand/80">{campaign.status}</span>
                        </div>
                        <p className="text-[10px] md:text-xs text-muted-foreground font-medium">
                          Spent: {formatCurrency(campaign.spent || 0)} <span className="mx-1">•</span> Budget: {formatCurrency(campaign.budget)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="hidden md:flex flex-col items-end gap-1">
                        <span className="text-[10px] font-bold text-foreground">{formatNumber(campaign.impressions || 0)} views</span>
                        <div className="flex items-center gap-1 text-[9px] font-bold text-emerald-500">
                          <TrendingUp className="h-2.5 w-2.5" />
                          {campaign.ctr || 0}% CTR
                        </div>
                      </div>
                      <Link href={`/dashboard/advertiser/campaigns/${campaign.id}`}>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-brand/10 hover:text-brand transition-all border-none">
                          <ArrowUpRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-20 flex flex-col items-center justify-center text-center">
                <div className="h-16 w-16 rounded-2xl bg-muted/20 flex items-center justify-center text-muted-foreground/40 mb-4">
                  <Megaphone className="h-8 w-8" />
                </div>
                <p className="font-bold text-foreground text-sm uppercase tracking-widest mb-1">Infrastructure Standby</p>
                <p className="text-[11px] text-muted-foreground font-medium max-w-[240px]">Initialize your first campaign to begin distributing assets across our premium network.</p>
              </div>
            )}
          </div>
        </Card>

        {/* Sidebar Cards */}
        <div className="lg:col-span-4 space-y-6 md:space-y-8">

          {/* Liquidity/Budget Card */}
          <Card className="border-border/40 bg-brand/[0.02] rounded-3xl p-6 md:p-7 shadow-sm overflow-hidden relative group">
            <div className="absolute top-0 right-0 h-32 w-32 md:h-40 md:w-40 bg-brand/10 blur-[60px] md:blur-[80px] rounded-full -mr-16 md:-mr-20 -mt-16 md:-mt-20 group-hover:bg-brand/15 transition-colors" />

            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Budget Pacing</h2>
                <DollarSign className="h-3.5 w-3.5 text-brand" />
              </div>

              <div className="space-y-4">
                <div className="flex items-end justify-between leading-none">
                  <div className="flex flex-col gap-1">
                    <span className="text-3xl md:text-4xl font-black text-foreground tracking-tighter">{formatCurrency(stats.remainingBudget)}</span>
                    <span className="text-[10px] font-bold text-brand uppercase tracking-widest">Available liquidity</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-semibold text-muted-foreground">
                    <span>Usage</span>
                    <span>63%</span>
                  </div>
                  <Progress value={63} className="h-1.5 bg-muted/50" />
                </div>
              </div>

              <Link href="/dashboard/advertiser/billing" className="block">
                <Button className="w-full h-11 rounded-2xl bg-brand hover:bg-brand-light shadow-lg shadow-brand/20 transition-all border-none font-bold uppercase text-[10px] tracking-widest">
                  <Plus className="mr-2 h-4 w-4" />
                  Increase Balance
                </Button>
              </Link>
            </div>
          </Card>

          {/* Performance Overview */}
          <Card className="border-border/40 bg-card/40 backdrop-blur-md rounded-3xl p-6 md:p-7 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground mb-6 flex items-center gap-2">
              <Target className="h-4 w-4 text-brand fill-brand" />
              ROI Insights
            </h2>
            <div className="space-y-5">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-background/50 border border-border/40">
                <div className="space-y-0.5">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Conversions</p>
                  <p className="text-lg font-bold text-foreground">{stats.conversions}</p>
                </div>
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-background/50 border border-border/40">
                <div className="space-y-0.5">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">CP-Conversion</p>
                  <p className="text-lg font-bold text-foreground">{formatCurrency(stats.costPerConversion)}</p>
                </div>
                <div className="h-8 w-8 rounded-lg bg-brand/10 flex items-center justify-center text-brand">
                  <DollarSign className="h-4 w-4" />
                </div>
              </div>

              <div className="pt-2">
                <Link href="/dashboard/advertiser/analytics" className="text-[10px] font-bold uppercase tracking-widest text-brand hover:underline flex items-center gap-1.5 transition-all">
                  Access Deep Analytics
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
