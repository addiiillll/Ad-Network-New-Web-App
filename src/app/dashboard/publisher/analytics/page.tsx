"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Loader } from "@/components/ui/loader"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts"
import { CalendarIcon, Download, TrendingUp, Eye, MousePointer, IndianRupee } from "lucide-react"
import { format, subDays } from "date-fns"

interface AnalyticsData {
  date: string
  impressions: number
  clicks: number
  earnings: number
  ctr: number
}

const chartConfig = {
  impressions: { label: "Impressions", color: "var(--chart-1)" },
  clicks: { label: "Clicks", color: "var(--chart-2)" },
  earnings: { label: "Revenue", color: "var(--chart-1)" },
  ctr: { label: "CTR", color: "var(--chart-1)" },
}

const metricOptions = [
  { value: "earnings", label: "Revenue" },
  { value: "impressions", label: "Impressions" },
  { value: "clicks", label: "Clicks" },
  { value: "ctr", label: "CTR" },
]

const axisTick = { fill: "var(--muted-text)", fontSize: 11 }

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  })
  const [selectedMetric, setSelectedMetric] = useState("earnings")
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([])
  const [totalStats, setTotalStats] = useState({ impressions: 0, clicks: 0, earnings: 0, ctr: 0 })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchAnalyticsData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange])

  const fetchAnalyticsData = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams({
        from: dateRange.from.toISOString(),
        to: dateRange.to.toISOString(),
      })
      const response = await fetch(`/api/publisher/analytics?${params}`)
      if (response.ok) {
        const data = await response.json()
        const formattedData = data.data.map((item: any) => ({
          date: format(new Date(item.date), "MMM dd"),
          impressions: item.impressions,
          clicks: item.clicks,
          earnings: item.earnings,
          ctr: item.ctr,
        }))
        setAnalyticsData(formattedData)
        setTotalStats(data.totals)
      } else {
        console.error("Failed to fetch analytics data")
        setAnalyticsData([])
      }
    } catch (error) {
      console.error("Failed to fetch analytics data:", error)
      setAnalyticsData([])
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount)

  const formatNumber = (num: number) => new Intl.NumberFormat("en-IN").format(num)

  const exportCsv = () => {
    if (!analyticsData.length) return
    const headers = ["date", "impressions", "clicks", "earnings", "ctr"]
    const rows = analyticsData.map((d) => [d.date, d.impressions, d.clicks, d.earnings, d.ctr].join(","))
    const csv = [headers.join(","), ...rows].join("\n")
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `analytics-${format(dateRange.from, "yyyy-MM-dd")}_${format(dateRange.to, "yyyy-MM-dd")}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const stats = [
    { label: "Revenue", value: formatCurrency(totalStats.earnings), icon: IndianRupee },
    { label: "Impressions", value: formatNumber(totalStats.impressions), icon: Eye },
    { label: "Clicks", value: formatNumber(totalStats.clicks), icon: MousePointer },
    { label: "Click-through rate", value: `${(totalStats.ctr ?? 0).toFixed(2)}%`, icon: TrendingUp },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Publisher</span>
          <h1 className="mt-2.5 font-display text-3xl font-semibold tracking-tight text-primary-text md:text-4xl">
            Analytics
          </h1>
          <p className="mt-1.5 text-sm text-secondary-text">
            How your ad spaces did in the chosen dates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 rounded-md border-border px-4 text-sm font-medium">
                <CalendarIcon className="size-4" />
                {format(dateRange.from, "LLL dd")} to {format(dateRange.to, "LLL dd, y")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto rounded-2xl p-0" align="end">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange.from}
                selected={dateRange}
                onSelect={(range) => {
                  if (range?.from && range?.to) setDateRange({ from: range.from, to: range.to })
                }}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>

          <Button
            variant="outline"
            onClick={exportCsv}
            disabled={!analyticsData.length}
            className="h-10 rounded-md border-border px-4 text-sm font-medium"
          >
            <Download className="size-4" />
            Export
          </Button>
        </div>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((item) => {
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
              <p className="mt-5 font-display text-2xl font-semibold tracking-tight text-primary-text md:text-3xl">
                {item.value}
              </p>
            </div>
          )
        })}
      </div>

      {/* Main trend */}
      <section className="rounded-2xl border border-border bg-surface">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-primary-text">Performance trend</h2>
            <p className="mt-0.5 text-xs text-muted-text">Daily totals over the selected range</p>
          </div>
          <Select value={selectedMetric} onValueChange={setSelectedMetric}>
            <SelectTrigger className="h-9 w-[150px] rounded-md border-border text-sm">
              <SelectValue placeholder="Metric" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {metricOptions.map((m) => (
                <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </header>
        <div className="p-4 md:p-6">
          {analyticsData.length === 0 ? (
            <EmptyChart isLoading={isLoading} />
          ) : (
            <ChartContainer config={chartConfig} className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsData} margin={{ left: -8, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={axisTick} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={axisTick} width={56} />
                  <ChartTooltip content={<ChartTooltipContent className="rounded-xl border-border bg-surface" />} />
                  <Area
                    isAnimationActive={false}
                    type="linear"
                    dataKey={selectedMetric}
                    stroke="var(--chart-1)"
                    strokeWidth={2.5}
                    fill="url(#colorMetric)"
                    fillOpacity={1}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          )}
        </div>
      </section>

      {/* Dual charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface">
          <header className="border-b border-border px-6 py-5">
            <h2 className="font-display text-base font-semibold text-primary-text">Clicks</h2>
            <p className="mt-0.5 text-xs text-muted-text">How many each day</p>
          </header>
          <div className="p-4 md:p-6">
            {analyticsData.length === 0 ? (
              <EmptyChart isLoading={isLoading} height="h-[260px]" />
            ) : (
              <ChartContainer config={chartConfig} className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData} margin={{ left: -12, right: 8, top: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={axisTick} />
                    <YAxis axisLine={false} tickLine={false} tick={axisTick} width={48} />
                    <ChartTooltip content={<ChartTooltipContent className="rounded-xl border-border bg-surface" />} />
                    <Bar isAnimationActive={false} dataKey="clicks" maxBarSize={24} fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface">
          <header className="border-b border-border px-6 py-5">
            <h2 className="font-display text-base font-semibold text-primary-text">Click-through rate</h2>
            <p className="mt-0.5 text-xs text-muted-text">Clicks per 100 impressions, in %</p>
          </header>
          <div className="p-4 md:p-6">
            {analyticsData.length === 0 ? (
              <EmptyChart isLoading={isLoading} height="h-[260px]" />
            ) : (
              <ChartContainer config={chartConfig} className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analyticsData} margin={{ left: -12, right: 8, top: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={axisTick} />
                    <YAxis axisLine={false} tickLine={false} tick={axisTick} width={48} />
                    <ChartTooltip content={<ChartTooltipContent className="rounded-xl border-border bg-surface" />} />
                    <Line
                      isAnimationActive={false}
                      type="linear"
                      dataKey="ctr"
                      stroke="var(--chart-1)"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 5, strokeWidth: 0, fill: "var(--chart-1)" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

function EmptyChart({ isLoading, height = "h-[360px]" }: { isLoading: boolean; height?: string }) {
  if (isLoading) {
    return (
      <div className={`flex ${height} items-center justify-center`}>
        <Loader label="Loading analytics" className="h-auto" />
      </div>
    )
  }
  return (
    <div className={`flex ${height} flex-col items-center justify-center gap-2 text-center`}>
      <span className="eyebrow">No data yet</span>
      <p className="max-w-xs text-sm text-secondary-text">
        There&apos;s no activity in this date range yet. Numbers appear once your ad spaces show ads.
      </p>
    </div>
  )
}
