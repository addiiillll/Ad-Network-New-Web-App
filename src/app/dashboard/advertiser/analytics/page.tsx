"use client"

import { useEffect, useMemo, useState } from "react"
import { format, subDays } from "date-fns"
import { motion } from "framer-motion"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"
import {
  IconCalendar,
  IconChartBar,
  IconDownload,
  IconEye,
  IconMapPin,
  IconMouse,
  IconRefresh,
  IconTargetArrow,
  IconWallet,
} from "@tabler/icons-react"

import {
  AdvertiserMetricCard,
  AdvertiserPageHeader,
  AdvertiserStatePanel,
  pageTransition,
} from "@/components/advertiser/advertiser-page-ui"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AnalyticsData, CampaignPerformance, RegionData } from "@/lib/types"

type Summary = {
  totalSpent: number
  totalImpressions: number
  totalClicks: number
  totalConversions: number
  overallCtr: number
  overallCostPerClick: number
  overallCostPerConversion: number
  trends?: {
    spent: number
    impressions: number
    clicks: number
    conversions: number
  }
}

const chartConfig = {
  spent: { label: "Spend", color: "var(--brand)" },
  impressions: { label: "Requests", color: "var(--brand)" },
  clicks: { label: "Clicks", color: "var(--success)" },
  conversions: { label: "Conversions", color: "var(--warning)" },
}

const regionColors = ["var(--brand)", "var(--success)", "var(--warning)", "var(--danger)"]

export default function AdvertiserAnalyticsPage() {
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  })
  const [selectedMetric, setSelectedMetric] = useState<keyof typeof chartConfig>("spent")
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([])
  const [campaignData, setCampaignData] = useState<CampaignPerformance[]>([])
  const [regionData, setRegionData] = useState<RegionData[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchAnalyticsData()
  }, [dateRange])

  const fetchAnalyticsData = async () => {
    try {
      setIsLoading(true)
      setError("")
      const days = Math.max(1, Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24)))
      const response = await fetch(`/api/advertiser/analytics?days=${days}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to fetch analytics data")

      setAnalyticsData(data.analyticsData || [])
      setCampaignData(data.campaignPerformance || [])
      setRegionData(data.regionData || [])
      setSummary(data.summary || null)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load analytics data"
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const totals = useMemo(() => {
    if (summary) return summary

    const totalStats = analyticsData.reduce(
      (acc, day) => ({
        totalSpent: acc.totalSpent + day.spent,
        totalImpressions: acc.totalImpressions + day.impressions,
        totalClicks: acc.totalClicks + day.clicks,
        totalConversions: acc.totalConversions + day.conversions,
      }),
      { totalSpent: 0, totalImpressions: 0, totalClicks: 0, totalConversions: 0 }
    )

    const overallCtr = totalStats.totalImpressions > 0 ? (totalStats.totalClicks / totalStats.totalImpressions) * 100 : 0
    const overallCostPerClick = totalStats.totalClicks > 0 ? totalStats.totalSpent / totalStats.totalClicks : 0
    const overallCostPerConversion = totalStats.totalConversions > 0 ? totalStats.totalSpent / totalStats.totalConversions : 0

    return { ...totalStats, overallCtr, overallCostPerClick, overallCostPerConversion }
  }, [analyticsData, summary])

  const hasActivity = analyticsData.some((item) => item.spent > 0 || item.impressions > 0 || item.clicks > 0 || item.conversions > 0)

  if (isLoading) return <AnalyticsSkeleton />

  if (error) {
    return (
      <AdvertiserStatePanel
        title="Analytics flow interrupted"
        description={error}
        action={<Button onClick={fetchAnalyticsData}>Retry</Button>}
      />
    )
  }

  return (
    <div className="space-y-6">
      <AdvertiserPageHeader
        eyebrow="Advertiser Analytics"
        title="Analytics"
        description="Inspect spend, request reach, click quality, conversion flow, and campaign efficiency."
        actions={
          <>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-11 rounded-md border-border">
                  <IconCalendar className="size-4 text-brand" stroke={1.75} />
                  {format(dateRange.from, "MMM dd")} - {format(dateRange.to, "MMM dd, yyyy")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto rounded-xl border-border bg-surface p-0" align="end">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange.from}
                  selected={dateRange}
                  onSelect={(range) => range?.from && range?.to && setDateRange({ from: range.from, to: range.to })}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
            <Button variant="outline" className="h-11 rounded-md border-border" onClick={fetchAnalyticsData}>
              <IconRefresh className="size-4" stroke={1.75} />
              Refresh
            </Button>
            <Button variant="outline" className="h-11 rounded-md border-border" onClick={() => toast.success("Analytics export prepared")}>
              <IconDownload className="size-4" stroke={1.75} />
              Export
            </Button>
          </>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdvertiserMetricCard label="Spend Routed" value={formatCurrency(totals.totalSpent)} helper={trendCopy(summary?.trends?.spent, "previous period")} icon={IconWallet} />
        <AdvertiserMetricCard label="Requests Reached" value={formatNumber(totals.totalImpressions)} helper={trendCopy(summary?.trends?.impressions, "previous period")} icon={IconEye} delay={0.04} />
        <AdvertiserMetricCard label="Verified Clicks" value={formatNumber(totals.totalClicks)} helper={trendCopy(summary?.trends?.clicks, "previous period")} icon={IconMouse} delay={0.08} />
        <AdvertiserMetricCard label="Conversions" value={formatNumber(totals.totalConversions)} helper={trendCopy(summary?.trends?.conversions, "previous period")} icon={IconTargetArrow} delay={0.12} />
      </section>

      <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
        <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-primary-text">Performance timeline</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Daily activity for the selected metric.</p>
          </div>
          <Select value={selectedMetric} onValueChange={(value) => setSelectedMetric(value as keyof typeof chartConfig)}>
            <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary md:w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="spent">Spend</SelectItem>
              <SelectItem value="impressions">Requests</SelectItem>
              <SelectItem value="clicks">Clicks</SelectItem>
              <SelectItem value="conversions">Conversions</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-6 h-[360px]">
          {hasActivity ? (
            <ChartContainer config={chartConfig} className="h-full w-full">
              <LineChart data={analyticsData} margin={{ left: 8, right: 8, top: 12, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={12} minTickGap={28} />
                <YAxis tickLine={false} axisLine={false} tickMargin={12} width={64} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey={selectedMetric}
                  stroke={`var(--color-${selectedMetric})`}
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ChartContainer>
          ) : (
            <AdvertiserStatePanel
              icon={IconChartBar}
              title="No analytics activity yet"
              description="Delivery signals will appear after approved campaigns start routing through placements."
              embedded
            />
          )}
        </div>
      </Card>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <CampaignPerformanceCard campaignData={campaignData} />
        <EfficiencyCard totals={totals} />
      </section>

      <RegionCard regionData={regionData} totalSpent={totals.totalSpent} />
    </div>
  )
}

function CampaignPerformanceCard({ campaignData }: { campaignData: CampaignPerformance[] }) {
  return (
    <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
      <div className="flex items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <h2 className="text-xl font-semibold text-primary-text">Campaign efficiency</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">Conversions by demand route.</p>
        </div>
        <IconChartBar className="size-5 text-brand" stroke={1.75} />
      </div>

      <div className="mt-6 h-[300px]">
        {campaignData.length ? (
          <ChartContainer config={chartConfig} className="h-full w-full">
            <BarChart data={campaignData} margin={{ left: 8, right: 8, top: 12, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={12} />
              <YAxis tickLine={false} axisLine={false} tickMargin={12} width={48} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="conversions" fill="var(--warning)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        ) : (
          <AdvertiserStatePanel
            icon={IconChartBar}
            title="No campaign performance yet"
            description="Campaign comparison appears after conversion data is recorded."
            embedded
          />
        )}
      </div>
    </Card>
  )
}

function EfficiencyCard({ totals }: { totals: Summary }) {
  const successRatio = totals.totalClicks > 0 ? (totals.totalConversions / totals.totalClicks) * 100 : 0
  const metrics = [
    { label: "Effective CTR", value: `${totals.overallCtr.toFixed(2)}%` },
    { label: "Cost per click", value: formatCurrency(totals.overallCostPerClick) },
    { label: "Cost per conversion", value: formatCurrency(totals.overallCostPerConversion) },
    { label: "Conversion ratio", value: `${successRatio.toFixed(2)}%` },
  ]

  return (
    <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
      <h2 className="text-xl font-semibold text-primary-text">Efficiency index</h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">Cost and quality signals for routed demand.</p>

      <div className="mt-6 space-y-3">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex min-h-14 items-center justify-between gap-4 rounded-lg border border-border bg-surface-secondary p-4">
            <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
            <p className="text-sm font-semibold text-primary-text">{metric.value}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}

function RegionCard({ regionData, totalSpent }: { regionData: RegionData[]; totalSpent: number }) {
  const hasRegionData = regionData.some((region) => region.spent > 0)

  return (
    <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
      <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-primary-text">Geographic spend distribution</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">Regional allocation returned by campaign analytics.</p>
        </div>
        <Badge variant="outline" className="w-fit rounded-md border-border bg-surface-secondary text-muted-foreground">
          <IconMapPin className="mr-1 size-3" stroke={1.75} />
          Regions
        </Badge>
      </div>

      {hasRegionData ? (
        <div className="mt-6 grid gap-8 md:grid-cols-[320px_minmax(0,1fr)] md:items-center">
          <div className="h-[260px]">
            <ChartContainer config={chartConfig} className="h-full w-full">
              <PieChart>
                <Pie data={regionData} innerRadius={64} outerRadius={100} paddingAngle={4} dataKey="spent">
                  {regionData.map((region, index) => (
                    <Cell key={region.region} fill={regionColors[index % regionColors.length]} stroke="var(--surface)" />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
          </div>
          <div className="space-y-3">
            {regionData.map((region, index) => (
              <motion.div
                key={region.region}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...pageTransition, delay: index * 0.03 }}
                className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface-secondary p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="size-3 rounded-full" style={{ backgroundColor: regionColors[index % regionColors.length] }} />
                  <p className="text-sm font-semibold text-primary-text">{region.region}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-primary-text">{formatCurrency(region.spent)}</p>
                  <p className="text-xs text-muted-foreground">{totalSpent > 0 ? ((region.spent / totalSpent) * 100).toFixed(1) : "0.0"}% weight</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <AdvertiserStatePanel
          icon={IconMapPin}
          title="No regional distribution yet"
          description="Regional spend appears once campaigns have delivery data."
          embedded
        />
      )}
    </Card>
  )
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-lg bg-surface-secondary" />
        ))}
      </div>
      <div className="h-[432px] animate-pulse rounded-xl bg-surface-secondary" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="h-[372px] animate-pulse rounded-xl bg-surface-secondary" />
        <div className="h-[372px] animate-pulse rounded-xl bg-surface-secondary" />
      </div>
    </div>
  )
}

function trendCopy(value: number | undefined, period: string) {
  if (typeof value !== "number" || value === 0) return `No previous ${period} movement`

  const direction = value > 0 ? "up" : "down"
  return `${Math.abs(value).toFixed(1)}% ${direction} vs ${period}`
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value || 0)
}
