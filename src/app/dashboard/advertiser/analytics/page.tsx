"use client"

import { useEffect, useMemo, useState } from "react"
import { format, subDays } from "date-fns"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"
import { Calendar as CalendarIcon, Download, Eye, MousePointer, RefreshCw, Target, Wallet } from "lucide-react"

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
import { AnalyticsData, CampaignPerformance, ClickLocation } from "@/lib/types"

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
  spent: { label: "Spend", color: "var(--chart-1)" },
  impressions: { label: "Impressions", color: "var(--chart-1)" },
  clicks: { label: "Clicks", color: "var(--chart-2)" },
  conversions: { label: "Conversions", color: "var(--chart-3)" },
}

const axisTick = { fill: "var(--muted-text)", fontSize: 11 }

export default function AdvertiserAnalyticsPage() {
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  })
  const [selectedMetric, setSelectedMetric] = useState<keyof typeof chartConfig>("spent")
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([])
  const [campaignData, setCampaignData] = useState<CampaignPerformance[]>([])
  const [clickLocations, setClickLocations] = useState<ClickLocation[]>([])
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
      setClickLocations(data.clickLocations || [])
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
        title="We could not load your analytics"
        description={error}
        action={
          <Button onClick={fetchAnalyticsData} className="h-10 rounded-md px-5 text-sm font-semibold">
            Retry
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-8">
      <AdvertiserPageHeader
        eyebrow="Advertiser"
        title="Analytics"
        description="Spend, impressions, clicks and conversions for the chosen dates."
        actions={
          <>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-10 rounded-md border-border px-4 text-sm font-medium">
                  <CalendarIcon className="size-4" />
                  {format(dateRange.from, "MMM dd")} to {format(dateRange.to, "MMM dd, y")}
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
              className="h-10 rounded-md border-border px-4 text-sm font-medium"
            >
              <RefreshCw className="size-4" />
              Refresh
            </Button>
            <Button
              variant="outline"
              onClick={() => downloadCsv(analyticsData)}
              disabled={!analyticsData.length}
              className="h-10 rounded-md border-border px-4 text-sm font-medium"
            >
              <Download className="size-4" />
              Export
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdvertiserMetricCard label="Spend" value={formatCurrency(totals.totalSpent)} helper={trendCopy(summary?.trends?.spent)} icon={Wallet} />
        <AdvertiserMetricCard label="Impressions" value={formatNumber(totals.totalImpressions)} helper={trendCopy(summary?.trends?.impressions)} icon={Eye} />
        <AdvertiserMetricCard label="Clicks" value={formatNumber(totals.totalClicks)} helper={trendCopy(summary?.trends?.clicks)} icon={MousePointer} />
        <AdvertiserMetricCard label="Conversions" value={formatNumber(totals.totalConversions)} helper={trendCopy(summary?.trends?.conversions)} icon={Target} />
      </div>

      {/* Timeline */}
      <section className="rounded-2xl border border-border bg-surface">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-primary-text">Day by day</h2>
            <p className="mt-0.5 text-xs text-muted-text">Pick a number to follow</p>
          </div>
          <Select value={selectedMetric} onValueChange={(value) => setSelectedMetric(value as keyof typeof chartConfig)}>
            <SelectTrigger className="h-9 w-[150px] rounded-md border-border text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="spent">Spend</SelectItem>
              <SelectItem value="impressions">Impressions</SelectItem>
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
                    isAnimationActive={false}
                    type="linear"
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
              description="Numbers appear here once an approved campaign starts running."
            />
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <CampaignPerformanceCard campaignData={campaignData} />
        </div>
        <EfficiencyCard totals={totals} />
      </div>

      <ClickLocationsCard locations={clickLocations} />
    </div>
  )
}

function CampaignPerformanceCard({ campaignData }: { campaignData: CampaignPerformance[] }) {
  return (
    <section className="rounded-2xl border border-border bg-surface">
      <header className="border-b border-border px-6 py-5">
        <h2 className="font-display text-base font-semibold text-primary-text">Conversions</h2>
        <p className="mt-0.5 text-xs text-muted-text">Conversions by campaign</p>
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
                <Bar isAnimationActive={false} dataKey="conversions" maxBarSize={48} fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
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
    { label: "Click-through rate", value: `${totals.overallCtr.toFixed(2)}%` },
    { label: "Cost per click", value: formatCurrency(totals.overallCostPerClick) },
    { label: "Cost per conversion", value: formatCurrency(totals.overallCostPerConversion) },
    { label: "Conversion rate", value: `${successRatio.toFixed(2)}%` },
  ]
  return (
    <section className="rounded-2xl border border-border bg-surface p-6">
      <span className="eyebrow">Cost and quality</span>
      <p className="mt-2 text-xs text-muted-text">What each click and conversion costs you</p>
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

function ClickLocationsCard({ locations }: { locations: ClickLocation[] }) {
  const total = locations.reduce((sum, location) => sum + location.clicks, 0)
  const listed = locations.slice(0, 7)
  const otherClicks = locations.slice(7).reduce((sum, location) => sum + location.clicks, 0)
  const rows = otherClicks ? [...listed, { place: "Everywhere else", clicks: otherClicks }] : listed
  const most = Math.max(...rows.map((row) => row.clicks), 1)

  return (
    <section className="rounded-2xl border border-border bg-surface">
      <header className="border-b border-border px-6 py-5">
        <h2 className="font-display text-base font-semibold text-primary-text">Clicks by location</h2>
        <p className="mt-0.5 text-xs text-muted-text">Worked out from each visitor&apos;s internet connection, so it is approximate</p>
      </header>
      <div className="p-4 md:p-6">
        {rows.length ? (
          <ul className="space-y-4">
            {rows.map((row) => (
              <li key={row.place}>
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-primary-text">{row.place}</span>
                  <span className="shrink-0 text-muted-text">
                    <span className="font-semibold text-primary-text">{formatNumber(row.clicks)}</span>{" "}
                    {((row.clicks / total) * 100).toFixed(1)}%
                  </span>
                </div>
                <div aria-hidden className="mt-2 h-1.5 rounded-r-sm" style={{ width: `${(row.clicks / most) * 100}%`, backgroundColor: "var(--chart-2)" }} />
              </li>
            ))}
          </ul>
        ) : (
          <ChartEmpty
            title="No click locations yet"
            description="States and countries appear here as people click your ads."
            height="h-[220px]"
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

function downloadCsv(days: AnalyticsData[]) {
  const rows = days.map((day) => [day.date, day.spent, day.impressions, day.clicks, day.conversions])
  const csv = [["Date", "Spend (INR)", "Impressions", "Clicks", "Conversions"], ...rows].map((row) => row.join(",")).join("\r\n")
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
  const link = document.createElement("a")
  link.href = url
  link.download = "adnet-analytics.csv"
  link.click()
  URL.revokeObjectURL(url)
}

function trendCopy(value: number | undefined) {
  if (typeof value !== "number" || value === 0) return "No prior-period movement"
  const direction = value > 0 ? "up" : "down"
  return `${Math.abs(value).toFixed(1)}% ${direction} vs prior period`
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value || 0)
}
