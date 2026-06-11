"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { motion, type Transition } from "framer-motion"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
} from "recharts"
import {
  IconAlertCircle,
  IconArrowUpRight,
  IconBuildingBank,
  IconChartBar,
  IconChecklist,
  IconCircleCheck,
  IconCircleDashed,
  IconClock,
  IconCreditCard,
  IconCursorText,
  IconEye,
  IconLock,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlus,
  IconRefresh,
  IconRoute,
  IconShieldCheck,
  IconShieldExclamation,
  IconTargetArrow,
  IconWallet,
} from "@tabler/icons-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Progress } from "@/components/ui/progress"
import { AdvertiserStats, Campaign } from "@/lib/types"
import { cn } from "@/lib/utils"

const transition: Transition = { duration: 0.4, ease: "easeOut" }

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
  spend: {
    label: "Spend",
    color: "var(--brand)",
  },
  clicks: {
    label: "Clicks",
    color: "var(--success)",
  },
}

const metricConfig = [
  {
    label: "Spend Routed",
    key: "totalSpent",
    helper: "Total cost cleared through placements",
    icon: IconWallet,
    format: "currency",
  },
  {
    label: "Requests Reached",
    key: "totalImpressions",
    helper: "Publisher requests reached",
    icon: IconEye,
    format: "number",
  },
  {
    label: "Verified Clicks",
    key: "totalClicks",
    helper: "Tracked engagement events",
    icon: IconCursorText,
    format: "number",
  },
  {
    label: "Effective CTR",
    key: "ctr",
    helper: "Click efficiency across campaigns",
    icon: IconTargetArrow,
    format: "percent",
  },
] as const

export default function AdvertiserDashboardPage() {
  const { data: session, status } = useSession()
  const [stats, setStats] = useState<AdvertiserStats>(emptyStats)
  const [recentCampaigns, setRecentCampaigns] = useState<Campaign[]>([])
  const [graphData, setGraphData] = useState<GraphPoint[]>([])
  const [profile, setProfile] = useState<AdvertiserProfileSummary | null>(null)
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
  }, [session?.user.role, status])

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      setError("")

      const response = await fetch("/api/advertiser/dashboard")
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Failed to load advertiser dashboard")
      }

      setStats(data.stats || emptyStats)
      setRecentCampaigns(data.recentCampaigns || [])
      setGraphData(data.graphData || [])
      setProfile(data.profile || null)
      setLastUpdated(new Date())
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to load advertiser dashboard")
    } finally {
      setIsLoading(false)
    }
  }

  const budgetUsage = useMemo(() => {
    const totalAvailable = stats.totalSpent + stats.remainingBudget
    if (totalAvailable <= 0) return 0
    return Math.min(100, Math.round((stats.totalSpent / totalAvailable) * 100))
  }, [stats.remainingBudget, stats.totalSpent])

  const isApproved = stats.adminVerified

  if (status === "loading") {
    return <DashboardSkeleton />
  }

  if (!session || session.user.role !== "ADVERTISER") {
    return (
      <StatePanel
        icon={IconAlertCircle}
        title="Advertiser access required"
        description="This workspace is reserved for advertiser accounts."
        action={<Button asChild><Link href="/auth/signin">Sign in</Link></Button>}
      />
    )
  }

  return (
    <div className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={transition}
        className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Advertiser Dashboard
          </p>
          <h1 className="text-3xl font-semibold leading-tight text-primary-text md:text-4xl">
            Overview
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-secondary-text md:text-base">
            Monitor spend, delivery, campaign routing, and account readiness from one operational view.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="outline" className="h-11 rounded-md border-border" onClick={fetchDashboardData} disabled={isLoading}>
            <IconRefresh className={cn("size-4", isLoading && "animate-spin")} stroke={1.75} />
            Refresh
          </Button>
          <Button
            asChild={isApproved}
            disabled={!isApproved}
            className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isApproved ? (
              <Link href="/dashboard/advertiser/campaigns/create">
                <IconPlus className="size-4" stroke={1.75} />
                New campaign
              </Link>
            ) : (
              <span>
                <IconLock className="size-4" stroke={1.75} />
                Awaiting approval
              </span>
            )}
          </Button>
        </div>
      </motion.header>

      {!isApproved ? <VerificationPanel stats={stats} profile={profile} /> : null}

      {error ? (
        <StatePanel
          icon={IconAlertCircle}
          title="Flow interrupted"
          description={error}
          action={<Button onClick={fetchDashboardData}>Retry</Button>}
        />
      ) : !isApproved ? (
        <LockedWorkspace />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metricConfig.map((metric, index) => (
              <MetricCard
                key={metric.label}
                label={metric.label}
                value={formatMetric(stats[metric.key], metric.format)}
                helper={metric.helper}
                icon={metric.icon}
                delay={index * 0.04}
                loading={isLoading}
              />
            ))}
          </section>

          <PerformanceChart graphData={graphData} isLoading={isLoading} lastUpdated={lastUpdated} />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <CampaignTable campaigns={recentCampaigns} isLoading={isLoading} />

            <div className="space-y-6">
              <BudgetCard stats={stats} budgetUsage={budgetUsage} />
              <ActionCard />
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function VerificationPanel({
  stats,
  profile,
}: {
  stats: AdvertiserStats
  profile: AdvertiserProfileSummary | null
}) {
  const isVerified = stats.adminVerified
  const Icon = isVerified ? IconShieldCheck : IconShieldExclamation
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
  const statusLabel = isVerified ? "Approved for delivery" : `${completedSteps}/4 checkpoints clear`
  const statusCopy = isVerified
    ? "Your advertiser account is cleared for campaign routing, billing, and marketplace delivery."
    : "Your exchange workspace stays locked until operations approves the advertiser account. Complete the required checkpoints to move review forward."

  const steps = [
    {
      label: "Business profile",
      description: businessReady
        ? `${profile?.companyName} is registered under ${profile?.industry}.`
        : "Complete company and industry details.",
      complete: businessReady,
      icon: IconBuildingBank,
      href: "/onboarding/advertiser",
      locked: false,
    },
    {
      label: "Billing readiness",
      description: billingReady
        ? `${formatCurrency(stats.remainingBudget)} available for post-approval delivery.`
        : "Add balance so delivery can start after approval.",
      complete: billingReady,
      icon: IconCreditCard,
      href: "/dashboard/advertiser/billing",
      locked: false,
    },
    {
      label: "Review queue",
      description: reviewReady
        ? "Profile and billing are ready for operations review."
        : "Review queue opens after profile and billing are complete.",
      complete: reviewReady,
      icon: IconChecklist,
      href: nextStepHref,
      locked: !reviewReady,
    },
    {
      label: "Exchange access",
      description: isVerified
        ? `Approved${approvedDate ? ` on ${approvedDate}` : ""}.`
        : "Campaigns, analytics, and delivery stay locked until approval.",
      complete: isVerified,
      icon: IconShieldCheck,
      href: "/dashboard/advertiser/campaigns",
      locked: !isVerified,
    },
  ]

  return (
    <Card
      className={cn(
        "overflow-hidden rounded-xl border p-0 shadow-none",
        isVerified
          ? "border-success/30 bg-surface"
          : "border-warning/40 bg-surface"
      )}
    >
      <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="p-5 md:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
            <div className="flex gap-4">
              <div
                className={cn(
                  "grid size-12 shrink-0 place-items-center rounded-lg border bg-surface-secondary",
                  isVerified ? "border-success/30" : "border-warning/40"
                )}
              >
                <Icon className={cn("size-6", isVerified ? "text-success" : "text-warning")} stroke={1.75} />
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-lg font-semibold text-primary-text">Verification center</h2>
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-md",
                      isVerified
                        ? "border-success/30 bg-success/10 text-success"
                        : "border-warning/40 bg-warning/10 text-warning"
                    )}
                  >
                    {statusLabel}
                  </Badge>
                </div>
                <p className="max-w-3xl text-sm leading-6 text-secondary-text">
                  {statusCopy}
                </p>
              </div>
            </div>

            <div className="w-full shrink-0 space-y-2 xl:w-72">
              <div className="flex items-center justify-between text-xs font-medium uppercase tracking-widest text-muted-foreground">
                <span>Readiness</span>
                <span>{readiness}%</span>
              </div>
              <Progress value={readiness} className="h-2 bg-surface-secondary" />
            </div>
          </div>

          <div className="mt-6 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-2">
            {steps.map((step, index) => (
              <VerificationStep key={step.label} step={step} index={index + 1} />
            ))}
          </div>
        </div>

        <aside
          className={cn(
            "border-t p-5 md:p-6 lg:border-l lg:border-t-0",
            isVerified ? "border-success/20 bg-success/10" : "border-warning/30 bg-warning/10"
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Operations review
              </p>
              <h3 className="mt-2 text-xl font-semibold leading-tight text-primary-text">
                {isVerified ? "Ready to route" : "Workspace locked"}
              </h3>
            </div>
            <div
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-md border bg-surface",
                isVerified ? "border-success/30" : "border-warning/40"
              )}
            >
              {isVerified ? (
                <IconChecklist className="size-5 text-success" stroke={1.75} />
              ) : (
                <IconLock className="size-5 text-warning" stroke={1.75} />
              )}
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-border bg-surface p-4">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Review notes
            </p>
            <p className="mt-3 text-sm leading-6 text-secondary-text">
              {stats.adminNotes
                ? stats.adminNotes
                : isVerified
                  ? "No open review notes. Your account can route approved campaigns."
                  : "No admin notes yet. Profile and billing details are the only actions available before approval."}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-surface p-3">
              <p className="text-2xl font-semibold text-primary-text">{completedSteps}</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">Clear</p>
            </div>
            <div className="rounded-lg border border-border bg-surface p-3">
              <p className="text-2xl font-semibold text-primary-text">{4 - completedSteps}</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">Open</p>
            </div>
          </div>

          <div className="mt-6 grid gap-3">
            {isVerified ? (
              <Button asChild className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover">
                <Link href="/dashboard/advertiser/campaigns/create">Launch next campaign</Link>
              </Button>
            ) : (
              <>
                <Button asChild className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover">
                  <Link href={nextStepHref}>Continue verification</Link>
                </Button>
                <Button asChild variant="outline" className="h-11 rounded-md border-border bg-surface">
                  <Link href="/dashboard/advertiser/billing">Review billing</Link>
                </Button>
              </>
            )}
          </div>
        </aside>
      </div>
    </Card>
  )
}

function VerificationStep({
  step,
  index,
}: {
  step: {
    label: string
    description: string
    complete: boolean
    icon: React.ComponentType<{ className?: string; stroke?: number }>
    href: string
    locked?: boolean
  }
  index: number
}) {
  const StatusIcon = step.complete ? IconCircleCheck : step.locked ? IconLock : IconCircleDashed
  const StepIcon = step.icon
  const content = (
    <div className="flex items-start gap-4">
      <div
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-md border",
          step.complete ? "border-success/30 bg-success/10" : "border-border bg-surface-secondary"
        )}
      >
        <StepIcon className={cn("size-5", step.complete ? "text-success" : "text-brand")} stroke={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-primary-text">
            {index}. {step.label}
          </p>
          <StatusIcon
            className={cn(
              "size-5 shrink-0",
              step.complete ? "text-success" : step.locked ? "text-warning" : "text-muted-foreground"
            )}
            stroke={1.75}
          />
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
        <p className="mt-3 text-xs font-medium uppercase tracking-widest text-brand opacity-0 transition-opacity group-hover:opacity-100">
          {step.locked ? "Locked" : "Open step"}
        </p>
      </div>
    </div>
  )

  if (step.locked) {
    return (
      <div className="group block cursor-not-allowed bg-surface p-5 opacity-80 md:p-6">
        {content}
      </div>
    )
  }

  return (
    <Link href={step.href} className="group block bg-surface p-5 transition-colors hover:bg-surface-secondary md:p-6">
      {content}
    </Link>
  )
}

function LockedWorkspace() {
  const lockedMetrics: {
    label: string
    helper: string
    icon: React.ComponentType<{ className?: string; stroke?: number }>
  }[] = [
    { label: "Spend Routed", helper: "Opens after approval", icon: IconWallet },
    { label: "Requests Reached", helper: "Waiting for delivery", icon: IconEye },
    { label: "Verified Clicks", helper: "No routing yet", icon: IconCursorText },
    { label: "Effective CTR", helper: "Pending traffic", icon: IconTargetArrow },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={transition} className="space-y-6">
      <Card className="rounded-xl border-warning/30 bg-surface p-5 shadow-none md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <div className="grid size-11 shrink-0 place-items-center rounded-md border border-warning/40 bg-warning/10">
              <IconLock className="size-5 text-warning" stroke={1.75} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-semibold text-primary-text">Overview pending approval</h2>
                <Badge variant="outline" className="rounded-md border-warning/40 bg-warning/10 text-warning">
                  Delivery locked
                </Badge>
              </div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                The dashboard is prepared, but live delivery, analytics, campaign tools, and routing controls open only after operations approval.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="outline" className="h-11 rounded-md border-border">
              <Link href="/dashboard/advertiser/billing">Review billing</Link>
            </Button>
            <Button asChild className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover">
              <Link href="/onboarding/advertiser">Update profile</Link>
            </Button>
          </div>
        </div>
      </Card>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {lockedMetrics.map(({ label, helper, icon: Icon }, index) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transition, delay: index * 0.04 }}
          >
            <Card className="min-h-36 rounded-lg border-border bg-surface p-5 shadow-none">
              <div className="flex items-start justify-between gap-4">
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
                <div className="grid size-10 place-items-center rounded-md border border-border bg-surface-secondary">
                  <Icon className="size-5 text-muted-foreground" stroke={1.75} />
                </div>
              </div>
              <div className="mt-5">
                <p className="text-3xl font-semibold tracking-tight text-muted-foreground">--</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{helper}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
          <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-primary-text">Performance trend</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Delivery analytics will populate when the exchange starts routing approved campaigns.
              </p>
            </div>
            <Badge variant="outline" className="w-fit rounded-md border-border bg-surface-secondary text-muted-foreground">
              Awaiting data
            </Badge>
          </div>

          <div className="mt-6 flex h-[320px] items-center justify-center rounded-lg border border-dashed border-border bg-surface-secondary/60">
            <div className="max-w-sm text-center">
              <IconChartBar className="mx-auto size-8 text-muted-foreground" stroke={1.75} />
              <p className="mt-3 text-sm font-medium text-primary-text">No exchange activity yet</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Spend, clicks, and routing patterns remain hidden until approval is complete.
              </p>
            </div>
          </div>
        </Card>

        <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Available now</p>
          <h2 className="mt-2 text-lg font-semibold text-primary-text">Account readiness</h2>
          <div className="mt-5 space-y-3">
            <ActionLink href="/onboarding/advertiser" label="Business profile" />
            <ActionLink href="/dashboard/advertiser/billing" label="Billing readiness" />
          </div>
        </Card>
      </section>
    </motion.div>
  )
}

function MetricCard({
  label,
  value,
  helper,
  icon: Icon,
  delay,
  loading,
}: {
  label: string
  value: string
  helper: string
  icon: React.ComponentType<{ className?: string; stroke?: number }>
  delay: number
  loading: boolean
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ ...transition, delay }}>
      <Card className="min-h-36 rounded-lg border-border bg-surface p-5 shadow-none">
        <div className="flex items-start justify-between gap-4">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
          <div className="grid size-10 place-items-center rounded-md border border-border bg-surface-secondary">
            <Icon className="size-5 text-brand" stroke={1.75} />
          </div>
        </div>
        <div className="mt-5">
          {loading ? (
            <div className="h-8 w-28 animate-pulse rounded-md bg-surface-secondary" />
          ) : (
            <p className="text-3xl font-semibold tracking-tight text-primary-text">{value}</p>
          )}
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{helper}</p>
        </div>
      </Card>
    </motion.div>
  )
}
function PerformanceChart({
  graphData,
  isLoading,
  lastUpdated,
}: {
  graphData: GraphPoint[]
  isLoading: boolean
  lastUpdated: Date | null
}) {
  const hasData = graphData.some(item => item.spend > 0 || item.clicks > 0 || item.impressions > 0)

  return (
    <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
      <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-primary-text">Performance trend</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Last 14 days of spend routed and verified click activity.
          </p>
        </div>
        <Badge variant="outline" className="w-fit rounded-md border-border bg-surface-secondary text-muted-foreground">
          <IconClock className="mr-1 size-3" stroke={1.75} />
          {lastUpdated ? lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Waiting"}
        </Badge>
      </div>

      <div className="mt-6 h-[320px]">
        {isLoading ? (
          <div className="h-full animate-pulse rounded-lg bg-surface-secondary" />
        ) : hasData ? (
          <ChartContainer config={chartConfig} className="h-full w-full">
            <ComposedChart data={graphData} margin={{ left: 8, right: 8, top: 12, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                minTickGap={28}
                tickFormatter={formatChartDate}
              />
              <YAxis
                yAxisId="spend"
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                width={64}
                tickFormatter={(value) => `$${Number(value).toLocaleString()}`}
              />
              <YAxis
                yAxisId="clicks"
                orientation="right"
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                width={48}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => formatChartDate(String(value))}
                    formatter={(value, name) => (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="text-muted-foreground">{name === "spend" ? "Spend" : "Clicks"}</span>
                        <span className="font-mono font-medium text-primary-text">
                          {name === "spend" ? formatCurrency(Number(value)) : Number(value).toLocaleString()}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Area
                yAxisId="spend"
                type="monotone"
                dataKey="spend"
                stroke="var(--color-spend)"
                fill="var(--color-spend)"
                fillOpacity={0.12}
                strokeWidth={2}
              />
              <Line
                yAxisId="clicks"
                type="monotone"
                dataKey="clicks"
                stroke="var(--color-clicks)"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ChartContainer>
        ) : (
          <StatePanel
            icon={IconChartBar}
            title="No performance data yet"
            description="Campaign analytics will appear here once delivery events are recorded."
            embedded
          />
        )}
      </div>
    </Card>
  )
}

function CampaignTable({ campaigns, isLoading }: { campaigns: Campaign[]; isLoading: boolean }) {
  return (
    <Card className="overflow-hidden rounded-xl border-border bg-surface py-0 shadow-none">
      <div className="flex flex-col gap-4 border-b border-border p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-primary-text">Recent campaigns</h2>
          <p className="mt-1 text-sm text-muted-foreground">Campaigns most recently returned by the exchange.</p>
        </div>
        <Button asChild variant="outline" className="h-11 rounded-md border-border">
          <Link href="/dashboard/advertiser/campaigns">
            View all
            <IconArrowUpRight className="size-4" stroke={1.75} />
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <CampaignListSkeleton />
      ) : campaigns.length > 0 ? (
        <div className="divide-y divide-border">
          {campaigns.map((campaign, index) => (
            <CampaignRow key={campaign.id} campaign={campaign} delay={index * 0.04} />
          ))}
        </div>
      ) : (
        <StatePanel
          icon={IconRoute}
          title="No campaigns yet"
          description="Create your first campaign to start matching demand with verified publisher inventory."
          action={
            <Button asChild>
              <Link href="/dashboard/advertiser/campaigns/create">
                <IconPlus className="size-4" stroke={1.75} />
                Create campaign
              </Link>
            </Button>
          }
          embedded
        />
      )}
    </Card>
  )
}

function BudgetCard({ stats, budgetUsage }: { stats: AdvertiserStats; budgetUsage: number }) {
  return (
    <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-primary-text">Budget pacing</h2>
          <p className="mt-1 text-sm text-muted-foreground">Available balance after routed spend.</p>
        </div>
        <div className="grid size-11 place-items-center rounded-md border border-border bg-surface-secondary">
          <IconCreditCard className="size-5 text-brand" stroke={1.75} />
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <p className="text-3xl font-semibold text-primary-text">{formatCurrency(stats.remainingBudget)}</p>
          <p className="mt-1 text-sm text-muted-foreground">Available liquidity</p>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-widest text-muted-foreground">
            <span>Spend usage</span>
            <span>{budgetUsage}%</span>
          </div>
          <Progress value={budgetUsage} className="h-2 bg-surface-secondary" />
        </div>
        <Button asChild className="h-11 w-full rounded-md bg-brand text-primary-foreground hover:bg-brand-hover">
          <Link href="/dashboard/advertiser/billing">
            <IconPlus className="size-4" stroke={1.75} />
            Add balance
          </Link>
        </Button>
      </div>
    </Card>
  )
}

function ActionCard() {
  return (
    <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
      <h2 className="text-lg font-semibold text-primary-text">Next actions</h2>
      <div className="mt-5 space-y-3">
        <ActionLink href="/dashboard/advertiser/campaigns/create" label="Create campaign" />
        <ActionLink href="/dashboard/advertiser/ads" label="Review creatives" />
        <ActionLink href="/dashboard/advertiser/analytics" label="Open analytics" />
      </div>
    </Card>
  )
}

function ActionLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex min-h-11 items-center justify-between rounded-md border border-border bg-surface-secondary px-3 text-sm font-medium text-primary-text transition-colors hover:border-brand hover:text-brand"
    >
      {label}
      <IconArrowUpRight className="size-4" stroke={1.75} />
    </Link>
  )
}

function CampaignRow({ campaign, delay }: { campaign: Campaign; delay: number }) {
  const spendShare = campaign.budget > 0 ? Math.min(100, Math.round(((campaign.spent || 0) / campaign.budget) * 100)) : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...transition, delay }}
      className="grid gap-4 p-5 transition-colors hover:bg-surface-secondary md:grid-cols-[minmax(0,1fr)_220px_44px] md:items-center"
    >
      <div className="flex min-w-0 gap-4">
        <div className="grid size-11 shrink-0 place-items-center rounded-md border border-border bg-surface-secondary">
          <IconChartBar className="size-5 text-brand" stroke={1.75} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/dashboard/advertiser/campaigns/${campaign.id}`} className="truncate text-sm font-semibold text-primary-text hover:text-brand">
              {campaign.name}
            </Link>
            <StatusBadge status={campaign.status} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {formatCurrency(campaign.spent || 0)} routed of {formatCurrency(campaign.budget)}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{formatNumber(campaign.impressions || 0)} requests</span>
          <span>{campaign.ctr || 0}% CTR</span>
        </div>
        <Progress value={spendShare} className="h-2 bg-surface-secondary" />
      </div>

      <Button asChild variant="ghost" size="icon" className="size-11 rounded-md">
        <Link href={`/dashboard/advertiser/campaigns/${campaign.id}`} aria-label={`Open ${campaign.name}`}>
          <IconArrowUpRight className="size-5" stroke={1.75} />
        </Link>
      </Button>
    </motion.div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const statusStyles: Record<string, string> = {
    ACTIVE: "border-success/30 bg-success/10 text-success",
    PAUSED: "border-warning/30 bg-warning/10 text-warning",
    DRAFT: "border-border bg-surface-secondary text-muted-foreground",
    COMPLETED: "border-brand/30 bg-brand/10 text-brand",
    REJECTED: "border-danger/30 bg-danger/10 text-danger",
  }

  const StatusIcon = status === "ACTIVE" ? IconPlayerPlay : status === "PAUSED" ? IconPlayerPause : IconClock

  return (
    <Badge variant="outline" className={cn("rounded-md capitalize", statusStyles[status] || "border-border bg-surface-secondary text-muted-foreground")}>
      <StatusIcon className="mr-1 size-3" stroke={1.75} />
      {status.replaceAll("_", " ").toLowerCase()}
    </Badge>
  )
}

function StatePanel({
  icon: Icon,
  title,
  description,
  action,
  embedded,
}: {
  icon: React.ComponentType<{ className?: string; stroke?: number }>
  title: string
  description: string
  action?: React.ReactNode
  embedded?: boolean
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-xl border border-border bg-surface p-8 text-center", embedded ? "min-h-72 border-0" : "min-h-[480px]")}>
      <div className="grid size-14 place-items-center rounded-lg border border-border bg-surface-secondary">
        <Icon className="size-7 text-brand" stroke={1.75} />
      </div>
      <h2 className="mt-5 text-xl font-semibold text-primary-text">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="h-36 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-lg bg-surface-secondary" />
        ))}
      </div>
      <div className="h-[392px] animate-pulse rounded-xl bg-surface-secondary" />
    </div>
  )
}

function CampaignListSkeleton() {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_220px_44px]">
          <div className="h-12 animate-pulse rounded-md bg-surface-secondary" />
          <div className="h-12 animate-pulse rounded-md bg-surface-secondary" />
          <div className="size-11 animate-pulse rounded-md bg-surface-secondary" />
        </div>
      ))}
    </div>
  )
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value)
}

function formatMetric(value: number, format: "currency" | "number" | "percent") {
  if (format === "currency") return formatCurrency(value)
  if (format === "percent") return `${value}%`
  return formatNumber(value)
}

function formatChartDate(value: string) {
  const date = new Date(value)
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function formatLongDate(value: Date | string | null | undefined) {
  if (!value) return ""

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}
