"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts"
import {
  ArrowUpRight,
  IndianRupee,
  Eye,
  Lock,
  MousePointer,
  Plus,
  RefreshCw,
  ShieldCheck,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Loader } from "@/components/ui/loader"
import { AdvertiserStats, Campaign } from "@/lib/types"
import { cn } from "@/lib/utils"

type GraphPoint = {
  date: string
  spend: number
  impressions: number
  clicks: number
  conversions: number
  ctr: number
}

type AdvertiserProfileSummary = {
  companyName?: string
  website?: string | null
  industry?: string
}

const emptyStats: AdvertiserStats = {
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
}

const chartConfig = {
  spend: { label: "Spend", color: "var(--brand)" },
  clicks: { label: "Clicks", color: "var(--gold)" },
}

const axisTick = { fill: "var(--muted-text)", fontSize: 11 }

const statusStyles: Record<string, string> = {
  ACTIVE: "border-brand/30 bg-brand/10 text-brand",
  PAUSED: "border-warning/30 bg-warning/10 text-warning",
  DRAFT: "border-border bg-surface-secondary text-secondary-text",
  PENDING: "border-warning/30 bg-warning/10 text-warning",
  PENDING_APPROVAL: "border-warning/30 bg-warning/10 text-warning",
  COMPLETED: "border-brand/30 bg-brand/10 text-brand",
  CANCELLED: "border-border bg-surface-secondary text-muted-text",
  REJECTED: "border-danger/30 bg-danger/10 text-danger",
}

export default function AdvertiserDashboardPage() {
  const { data: session, status } = useSession()
  const [stats, setStats] = useState<AdvertiserStats>(emptyStats)
  const [recentCampaigns, setRecentCampaigns] = useState<Campaign[]>([])
  const [graphData, setGraphData] = useState<GraphPoint[]>([])
  const [profile, setProfile] = useState<AdvertiserProfileSummary | null>(null)
  const [initialLoad, setInitialLoad] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => {
    if (status === "loading") return
    if (session?.user.role === "ADVERTISER") {
      fetchDashboardData()
      return
    }
    setIsLoading(false)
    setInitialLoad(false)
  }, [session?.user.role, status])

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      setError("")
      const response = await fetch("/api/advertiser/dashboard")
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to load advertiser dashboard")
      setStats(data.stats || emptyStats)
      setRecentCampaigns(data.recentCampaigns || [])
      setGraphData(data.graphData || [])
      setProfile(data.profile || null)
      setLastUpdated(new Date())
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to load advertiser dashboard")
    } finally {
      setIsLoading(false)
      setInitialLoad(false)
    }
  }

  const budgetUsage = useMemo(() => {
    const totalAvailable = stats.totalSpent + stats.remainingBudget
    if (totalAvailable <= 0) return 0
    return Math.min(100, Math.round((stats.totalSpent / totalAvailable) * 100))
  }, [stats.remainingBudget, stats.totalSpent])

  const isApproved = stats.adminVerified
  const company = profile?.companyName?.trim() || "there"

  if (status === "loading" || initialLoad) {
    return <Loader label="Loading dashboard" fullscreen />
  }

  if (!session || session.user.role !== "ADVERTISER") {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <span className="eyebrow">Access required</span>
        <p className="mt-3 max-w-sm text-sm leading-6 text-secondary-text">
          This workspace is reserved for advertiser accounts.
        </p>
        <Button asChild className="mt-6 h-11 rounded-full px-6 text-sm font-semibold">
          <Link href="/auth/signin">Sign in</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Advertiser · Overview</span>
          <h1 className="mt-2.5 font-display text-3xl font-medium tracking-tight text-primary-text md:text-4xl">
            Welcome back, {company}.
          </h1>
          <p className="mt-1.5 text-sm text-secondary-text">
            {isApproved
              ? `Routing ${stats.activeCampaigns} active ${stats.activeCampaigns === 1 ? "campaign" : "campaigns"}.`
              : "Your workspace unlocks once operations approves the account."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchDashboardData}
            className="h-9 rounded-full border-border px-4 text-sm font-medium"
          >
            <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
            Refresh
          </Button>
          {isApproved ? (
            <Button asChild size="sm" className="h-9 rounded-full px-4 text-sm font-semibold">
              <Link href="/dashboard/advertiser/campaigns/create">
                <Plus className="size-4" />
                New campaign
              </Link>
            </Button>
          ) : (
            <Button disabled size="sm" className="h-9 rounded-full px-4 text-sm font-semibold">
              <Lock className="size-4" />
              Awaiting approval
            </Button>
          )}
        </div>
      </div>

      {error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-danger/30 bg-danger/[0.05] px-6 py-16 text-center">
          <span className="eyebrow text-danger">Flow interrupted</span>
          <p className="mt-3 max-w-sm text-sm leading-6 text-secondary-text">{error}</p>
          <Button onClick={fetchDashboardData} className="mt-6 h-10 rounded-full px-5 text-sm font-semibold">
            Retry
          </Button>
        </div>
      ) : !isApproved ? (
        <VerificationCenter stats={stats} profile={profile} />
      ) : (
        <>
          {/* Live meter row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MeterCard
              label="Spend today"
              value={formatCurrency(stats.todaySpent)}
              sub={`${formatCurrency(stats.totalSpent)} all-time`}
              icon={IndianRupee}
            />
            <MeterCard
              label="Budget left"
              value={formatCurrency(stats.remainingBudget)}
              sub={`${budgetUsage}% of funds routed`}
              icon={Wallet}
              meter={budgetUsage}
            />
            <MeterCard
              label="Active campaigns"
              value={formatNumber(stats.activeCampaigns)}
              sub={`${formatNumber(recentCampaigns.length)} recent`}
              icon={Target}
            />
            <MeterCard
              label="Effective CTR"
              value={`${stats.ctr.toFixed(2)}%`}
              sub={`${formatNumber(stats.totalClicks)} verified clicks`}
              icon={TrendingUp}
            />
          </div>

          {/* Chart + budget pacing */}
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-2xl border border-border bg-surface lg:col-span-2">
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-5">
                <div>
                  <h2 className="font-display text-lg font-medium text-primary-text">Delivery trend</h2>
                  <p className="mt-0.5 text-xs text-muted-text">Spend routed and verified clicks · last 14 days</p>
                </div>
                <span className="font-mono text-xs text-muted-text">
                  {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : ""}
                </span>
              </header>
              <div className="p-4 md:p-6">
                <DeliveryChart graphData={graphData} isLoading={isLoading} />
              </div>
            </section>

            <BudgetPacing stats={stats} budgetUsage={budgetUsage} />
          </div>

          {/* Campaigns spine */}
          <CampaignsTable campaigns={recentCampaigns} />
        </>
      )}
    </div>
  )
}

function MeterCard({
  label,
  value,
  sub,
  icon: Icon,
  meter,
}: {
  label: string
  value: string
  sub: string
  icon: React.ElementType
  meter?: number
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 transition-colors duration-200 hover:border-brand/40">
      <div className="flex items-center justify-between">
        <span className="eyebrow">{label}</span>
        <Icon className="size-4 text-muted-text" />
      </div>
      <p className="mt-5 font-display text-2xl font-semibold tracking-tight text-primary-text md:text-3xl">
        {value}
      </p>
      {typeof meter === "number" ? (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${meter}%` }} />
        </div>
      ) : null}
      <p className="mt-1.5 text-sm text-secondary-text">{sub}</p>
    </div>
  )
}

function DeliveryChart({ graphData, isLoading }: { graphData: GraphPoint[]; isLoading: boolean }) {
  const hasData = graphData.some((d) => d.spend > 0 || d.clicks > 0 || d.impressions > 0)

  if (isLoading) {
    return (
      <div className="flex h-[320px] items-center justify-center">
        <Loader label="Loading delivery" className="h-auto" />
      </div>
    )
  }

  if (!hasData) {
    return (
      <div className="flex h-[320px] flex-col items-center justify-center gap-2 text-center">
        <span className="eyebrow">No delivery yet</span>
        <p className="max-w-xs text-sm text-secondary-text">
          Spend, clicks, and routing patterns appear here once approved campaigns start delivering.
        </p>
      </div>
    )
  }

  return (
    <ChartContainer config={chartConfig} className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={graphData} margin={{ left: -8, right: 8, top: 8 }}>
          <defs>
            <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.25} />
              <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={axisTick} dy={8} tickFormatter={formatChartDate} minTickGap={28} />
          <YAxis yAxisId="spend" axisLine={false} tickLine={false} tick={axisTick} width={56} tickFormatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`} />
          <YAxis yAxisId="clicks" orientation="right" axisLine={false} tickLine={false} tick={axisTick} width={40} />
          <ChartTooltip
            content={
              <ChartTooltipContent
                className="rounded-xl border-border bg-surface"
                labelFormatter={(value) => formatChartDate(String(value))}
                formatter={(value, name) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="text-secondary-text">{name === "spend" ? "Spend" : "Clicks"}</span>
                    <span className="font-mono font-medium text-primary-text">
                      {name === "spend" ? formatCurrency(Number(value)) : Number(value).toLocaleString()}
                    </span>
                  </div>
                )}
              />
            }
          />
          <Area yAxisId="spend" type="monotone" dataKey="spend" stroke="var(--brand)" strokeWidth={2.5} fill="url(#colorSpend)" fillOpacity={1} />
          <Line yAxisId="clicks" type="monotone" dataKey="clicks" stroke="var(--gold)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, strokeWidth: 0, fill: "var(--gold)" }} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}

function BudgetPacing({ stats, budgetUsage }: { stats: AdvertiserStats; budgetUsage: number }) {
  const rows = [
    ["Routed spend", formatCurrency(stats.totalSpent)],
    ["Conversions", formatNumber(stats.conversions)],
    ["Cost / conversion", formatCurrency(stats.costPerConversion)],
  ]
  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-6">
        <span className="eyebrow">Budget pacing</span>
        <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-primary-text">
          {formatCurrency(stats.remainingBudget)}
        </p>
        <p className="mt-1 text-sm text-secondary-text">Available liquidity</p>
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-muted-text">
            <span>Spend usage</span>
            <span className="font-mono">{budgetUsage}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${budgetUsage}%` }} />
          </div>
        </div>
        <dl className="mt-6 border-t border-border">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between border-b border-border py-3">
              <dt className="text-sm text-secondary-text">{label}</dt>
              <dd className="text-sm font-semibold text-primary-text">{value}</dd>
            </div>
          ))}
        </dl>
        <Button asChild className="mt-6 h-11 w-full rounded-full text-sm font-semibold">
          <Link href="/dashboard/advertiser/billing">
            <Plus className="size-4" />
            Add balance
          </Link>
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6">
        <span className="eyebrow">Next actions</span>
        <div className="mt-4 space-y-3">
          <ActionLink href="/dashboard/advertiser/campaigns/create" label="Create campaign" />
          <ActionLink href="/dashboard/advertiser/ads" label="Review creatives" />
          <ActionLink href="/dashboard/advertiser/analytics" label="Open analytics" />
        </div>
      </div>
    </section>
  )
}

function ActionLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex min-h-11 items-center justify-between rounded-xl border border-border bg-surface-secondary/40 px-4 text-sm font-medium text-primary-text transition-colors hover:border-brand/40 hover:text-brand"
    >
      {label}
      <ArrowUpRight className="size-4" />
    </Link>
  )
}

function CampaignsTable({ campaigns }: { campaigns: Campaign[] }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface">
      <header className="flex items-center justify-between border-b border-border px-6 py-5">
        <div>
          <h2 className="font-display text-lg font-medium text-primary-text">Campaigns</h2>
          <p className="mt-0.5 text-xs text-muted-text">Most recent delivery across your account</p>
        </div>
        <Button asChild variant="ghost" size="sm" className="h-8 rounded-full px-3 text-xs font-medium text-brand hover:text-brand">
          <Link href="/dashboard/advertiser/campaigns">View all</Link>
        </Button>
      </header>

      {campaigns.length > 0 ? (
        <ul>
          {campaigns.map((campaign, idx) => {
            const spendShare =
              campaign.budget > 0 ? Math.min(100, Math.round(((campaign.spent || 0) / campaign.budget) * 100)) : 0
            return (
              <li
                key={campaign.id}
                className={cn(
                  "grid grid-cols-1 items-center gap-4 px-6 py-4 transition-colors duration-200 hover:bg-surface-secondary/40 md:grid-cols-[minmax(0,1fr)_200px_120px_40px]",
                  idx !== campaigns.length - 1 && "border-b border-border"
                )}
              >
                {/* Name + status */}
                <div className="flex items-center gap-3">
                  <span className={cn("size-2 shrink-0 rounded-full", campaign.status === "ACTIVE" ? "bg-brand" : campaign.status === "PAUSED" ? "bg-warning" : "bg-muted-text")} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/advertiser/campaigns/${campaign.id}`}
                        className="truncate text-sm font-medium text-primary-text hover:text-brand"
                      >
                        {campaign.name}
                      </Link>
                      <StatusBadge status={campaign.status} />
                    </div>
                    <p className="mt-1 text-xs text-muted-text">
                      {formatCurrency(campaign.spent || 0)} of {formatCurrency(campaign.budget)} routed
                    </p>
                  </div>
                </div>

                {/* Spend bar */}
                <div className="hidden md:block">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${spendShare}%` }} />
                  </div>
                  <p className="mt-1.5 font-mono text-[11px] text-muted-text">{spendShare}% spent</p>
                </div>

                {/* Metrics */}
                <div className="hidden text-right md:block">
                  <p className="text-sm font-semibold text-primary-text">{(campaign.ctr || 0).toFixed(2)}%</p>
                  <p className="mt-1 text-[11px] text-muted-text">{formatNumber(campaign.impressions || 0)} req</p>
                </div>

                {/* Arrow */}
                <Link
                  href={`/dashboard/advertiser/campaigns/${campaign.id}`}
                  className="hidden size-9 place-items-center justify-self-end rounded-lg text-muted-text transition-colors hover:text-brand md:grid"
                  aria-label={`Open ${campaign.name}`}
                >
                  <ArrowUpRight className="size-4" />
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <span className="eyebrow">No campaigns yet</span>
          <p className="mt-3 max-w-xs text-sm leading-6 text-secondary-text">
            Create your first campaign to start matching demand with verified publisher inventory.
          </p>
          <Button asChild className="mt-6 h-10 rounded-full px-5 text-sm font-semibold">
            <Link href="/dashboard/advertiser/campaigns/create">
              <Plus className="size-4" />
              Create campaign
            </Link>
          </Button>
        </div>
      )}
    </section>
  )
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
        statusStyles[status] || "border-border bg-surface-secondary text-muted-text"
      )}
    >
      {status.replaceAll("_", " ").toLowerCase()}
    </span>
  )
}

function VerificationCenter({
  stats,
  profile,
}: {
  stats: AdvertiserStats
  profile: AdvertiserProfileSummary | null
}) {
  const isVerified = stats.adminVerified
  const businessReady = Boolean(profile?.companyName && profile?.industry)
  const billingReady = stats.remainingBudget > 0
  const reviewReady = businessReady && billingReady
  const completedSteps = [businessReady, billingReady, reviewReady, isVerified].filter(Boolean).length
  const readiness = Math.round((completedSteps / 4) * 100)
  const approvedDate = formatLongDate(stats.adminVerifiedAt)
  const nextStepHref = !businessReady
    ? "/onboarding/advertiser"
    : !billingReady
      ? "/dashboard/advertiser/billing"
      : "/dashboard/advertiser"

  const steps = [
    {
      label: "Business profile",
      description: businessReady
        ? `${profile?.companyName} is registered under ${profile?.industry}.`
        : "Complete your company and industry details.",
      complete: businessReady,
      href: "/onboarding/advertiser",
      locked: false,
    },
    {
      label: "Billing readiness",
      description: billingReady
        ? `${formatCurrency(stats.remainingBudget)} available for post-approval delivery.`
        : "Add balance so delivery can start the moment you're approved.",
      complete: billingReady,
      href: "/dashboard/advertiser/billing",
      locked: false,
    },
    {
      label: "Operations review",
      description: reviewReady
        ? "Profile and billing are ready for the review queue."
        : "Opens automatically once profile and billing are complete.",
      complete: reviewReady,
      href: nextStepHref,
      locked: !reviewReady,
    },
    {
      label: "Exchange access",
      description: isVerified
        ? `Approved${approvedDate ? ` on ${approvedDate}` : ""}.`
        : "Campaigns, analytics, and delivery unlock after approval.",
      complete: isVerified,
      href: "/dashboard/advertiser/campaigns",
      locked: !isVerified,
    },
  ]

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Steps */}
      <section className="rounded-2xl border border-border bg-surface lg:col-span-2">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-5">
          <div>
            <span className="eyebrow">Verification</span>
            <h2 className="mt-1.5 font-display text-lg font-medium text-primary-text">Get cleared for delivery</h2>
          </div>
          <span className="inline-flex items-center rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-[11px] font-medium text-warning">
            {completedSteps}/4 checkpoints clear
          </span>
        </header>
        <ol>
          {steps.map((step, idx) => (
            <li
              key={step.label}
              className={cn(
                "flex items-start gap-5 px-6 py-5",
                idx !== steps.length - 1 && "border-b border-border"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 font-mono text-sm tabular-nums",
                  step.complete ? "text-brand" : step.locked ? "text-muted-text" : "text-secondary-text"
                )}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-primary-text">{step.label}</p>
                  {step.complete ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brand">
                      <ShieldCheck className="size-3.5" />
                      Clear
                    </span>
                  ) : step.locked ? (
                    <Lock className="size-3.5 text-muted-text" />
                  ) : (
                    <Link href={step.href} className="text-[11px] font-medium text-brand hover:underline">
                      Open
                    </Link>
                  )}
                </div>
                <p className="mt-1.5 text-sm leading-6 text-secondary-text">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Status side */}
      <section className="space-y-6">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <span className="eyebrow">Readiness</span>
          <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-primary-text">{readiness}%</p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${readiness}%` }} />
          </div>
          <p className="mt-4 text-sm leading-6 text-secondary-text">
            Your exchange workspace stays locked until operations approves the account. Clear the checkpoints to move
            review forward.
          </p>
          <Button asChild className="mt-5 h-11 w-full rounded-full text-sm font-semibold">
            <Link href={nextStepHref}>Continue verification</Link>
          </Button>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6">
          <span className="eyebrow">Review notes</span>
          <p className="mt-4 text-sm leading-6 text-secondary-text">
            {stats.adminNotes
              ? stats.adminNotes
              : "No admin notes yet. Completing your profile and billing are the only actions available before approval."}
          </p>
        </div>
      </section>
    </div>
  )
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value)
}

function formatChartDate(value: string) {
  const date = new Date(value)
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function formatLongDate(value: Date | string | null | undefined) {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}
