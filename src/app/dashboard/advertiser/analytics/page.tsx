"use client"

import { useEffect, useMemo, useState } from "react"
import { format, subDays } from "date-fns"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"
import { Calendar as CalendarIcon, Download, Eye, MapPin, MousePointer, RefreshCw, Target, Wallet } from "lucide-react"

import {
  AdvertiserMetricCard,
  AdvertiserPageHeader,
  AdvertiserStatePanel,
} from "@/components/advertiser/advertiser-page-ui"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Loader } from "@/components/ui/loader"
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
  clicks: { label: "Clicks", color: "var(--gold)" },
  conversions: { label: "Conversions", color: "var(--gold)" },
}

const regionColors = ["var(--brand)", "var(--gold)", "var(--warning)", "var(--danger)"]
const axisTick = { fill: "var(--muted-text)", fontSize: 11 }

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const totals = useMemo<Summary>(() => {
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

  if (isLoading) return <Loader label="Loading analytics" fullscreen />

  if (error) {
    return (
      <AdvertiserStatePanel
        title="Analytics flow interrupted"
        description={error}
        action={
          <Button onClick={fetchAnalyticsData} className="h-10 rounded-full px-5 text-sm font-semibold">
            Retry
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-8">
      <AdvertiserPageHeader
        eyebrow="Advertiser · Analytics"
        title="Analytics"
        description="Spend, request reach, click quality, conversion flow, and campaign efficiency."
        actions={
          <>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-10 rounded-full border-border px-4 text-sm font-medium">
                  <CalendarIcon className="size-4" />
                  {format(dateRange.from, "MMM dd")} – {format(dateRange.to, "MMM dd, y")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto rounded-2xl p-0" align="end">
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
            <Button
              variant="outline"
              onClick={fetchAnalyticsData}
              className="h-10 rounded-full border-border px-4 text-sm font-medium"
            >
              <RefreshCw className="size-4" />
              Refresh
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.success("Analytics export prepared")}
              className="h-10 rounded-full border-border px-4 text-sm font-medium"
            >
              <Download className="size-4" />
              Export
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdvertiserMetricCard label="Spend routed" value={formatCurrency(totals.totalSpent)} helper={trendCopy(summary?.trends?.spent)} icon={Wallet} />
        <AdvertiserMetricCard label="Requests" value={formatNumber(totals.totalImpressions)} helper={trendCopy(summary?.trends?.impressions)} icon={Eye} />
        <AdvertiserMetricCard label="Verified clicks" value={formatNumber(totals.totalClicks)} helper={trendCopy(summary?.trends?.clicks)} icon={MousePointer} />
        <AdvertiserMetricCard label="Conversions" value={formatNumber(totals.totalConversions)} helper={trendCopy(summary?.trends?.conversions)} icon={Target} />
      </div>

      {/* Timeline */}
      <section className="rounded-2xl border border-border bg-surface">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-medium text-primary-text">Performance timeline</h2>
            <p className="mt-0.5 text-xs text-muted-text">Daily activity for the selected metric</p>
          </div>
          <Select value={selectedMetric} onValueChange={(value) => setSelectedMetric(value as keyof typeof chartConfig)}>
            <SelectTrigger className="h-9 w-[150px] rounded-full border-border text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="spent">Spend</SelectItem>
              <SelectItem value="impressions">Requests</SelectItem>
              <SelectItem value="clicks">Clicks</SelectItem>
              <SelectItem value="conversions">Conversions</SelectItem>
            </SelectContent>
          </Select>
        </header>
        <div className="p-4 md:p-6">
          {hasActivity ? (
            <ChartContainer config={chartConfig} className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analyticsData} margin={{ left: -8, right: 8, top: 8 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tick={axisTick} dy={8} minTickGap={28} />
                  <YAxis tickLine={false} axisLine={false} tick={axisTick} width={56} />
                  <ChartTooltip content={<ChartTooltipContent className="rounded-xl border-border bg-surface" />} />
                  <Line
                    type="monotone"
                    dataKey={selectedMetric}
                    stroke={`var(--color-${selectedMetric})`}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          ) : (
            <ChartEmpty
              title="No analytics activity yet"
              description="Delivery signals appear once approved campaigns start routing through placements."
            />
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CampaignPerformanceCard campaignData={campaignData} />
        </div>
        <EfficiencyCard totals={totals} />
      </div>

      <RegionCard regionData={regionData} totalSpent={totals.totalSpent} />
    </div>
  )
}

function CampaignPerformanceCard({ campaignData }: { campaignData: CampaignPerformance[] }) {
  return (
    <section className="rounded-2xl border border-border bg-surface">
      <header className="border-b border-border px-6 py-5">
        <h2 className="font-display text-base font-medium text-primary-text">Campaign efficiency</h2>
        <p className="mt-0.5 text-xs text-muted-text">Conversions by demand route</p>
      </header>
      <div className="p-4 md:p-6">
        {campaignData.length ? (
          <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignData} margin={{ left: -12, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={axisTick} />
                <YAxis tickLine={false} axisLine={false} tick={axisTick} width={48} />
                <ChartTooltip content={<ChartTooltipContent className="rounded-xl border-border bg-surface" />} />
                <Bar dataKey="conversions" fill="var(--gold)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        ) : (
          <ChartEmpty
            title="No campaign performance yet"
            description="Campaign comparison appears after conversion data is recorded."
            height="h-[300px]"
          />
        )}
      </div>
    </section>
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
    <section className="rounded-2xl border border-border bg-surface p-6">
      <span className="eyebrow">Efficiency index</span>
      <p className="mt-2 text-xs text-muted-text">Cost and quality signals for routed demand</p>
      <div className="mt-5 border-t border-border">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex items-center justify-between border-b border-border py-3.5">
            <p className="text-sm text-secondary-text">{metric.label}</p>
            <p className="text-sm font-semibold text-primary-text">{metric.value}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function RegionCard({ regionData, totalSpent }: { regionData: RegionData[]; totalSpent: number }) {
  const hasRegionData = regionData.some((region) => region.spent > 0)

  return (
    <section className="rounded-2xl border border-border bg-surface">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-5">
        <div>
          <h2 className="font-display text-base font-medium text-primary-text">Geographic spend</h2>
          <p className="mt-0.5 text-xs text-muted-text">Regional allocation across campaigns</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 text-[11px] font-medium text-muted-text">
          <MapPin className="size-3" />
          Regions
        </span>
      </header>
      <div className="p-4 md:p-6">
        {hasRegionData ? (
          <div className="grid gap-8 md:grid-cols-[300px_minmax(0,1fr)] md:items-center">
            <ChartContainer config={chartConfig} className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={regionData} innerRadius={64} outerRadius={100} paddingAngle={4} dataKey="spent">
                    {regionData.map((region, index) => (
                      <Cell key={region.region} fill={regionColors[index % regionColors.length]} stroke="var(--surface)" />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent className="rounded-xl border-border bg-surface" />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
            <div className="space-y-2.5">
              {regionData.map((region, index) => (
                <div
                  key={region.region}
                  className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-secondary/40 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: regionColors[index % regionColors.length] }} />
                    <p className="text-sm font-medium text-primary-text">{region.region}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary-text">{formatCurrency(region.spent)}</p>
                    <p className="text-[11px] text-muted-text">
                      {totalSpent > 0 ? ((region.spent / totalSpent) * 100).toFixed(1) : "0.0"}% weight
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <ChartEmpty
            title="No regional distribution yet"
            description="Regional spend appears once campaigns have delivery data."
            height="h-[260px]"
          />
        )}
      </div>
    </section>
  )
}

function ChartEmpty({ title, description, height = "h-[360px]" }: { title: string; description: string; height?: string }) {
  return (
    <div className={`flex ${height} flex-col items-center justify-center gap-2 text-center`}>
      <span className="eyebrow">{title}</span>
      <p className="max-w-xs text-sm text-secondary-text">{description}</p>
    </div>
  )
}

function trendCopy(value: number | undefined) {
  if (typeof value !== "number" || value === 0) return "No prior-period movement"
  const direction = value > 0 ? "up" : "down"
  return `${Math.abs(value).toFixed(1)}% ${direction} vs prior period`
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
