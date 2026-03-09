"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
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
  ResponsiveContainer
} from "recharts"
import { CalendarIcon, Download, TrendingUp, Eye, MousePointer, DollarSign } from "lucide-react"
import { format, subDays } from "date-fns"
import { cn } from "@/lib/utils"

interface AnalyticsData {
  date: string
  impressions: number
  clicks: number
  earnings: number
  ctr: number
}

const chartConfig = {
  impressions: {
    label: "Impressions",
    color: "hsl(var(--chart-1))",
  },
  clicks: {
    label: "Clicks",
    color: "hsl(var(--chart-2))",
  },
  earnings: {
    label: "Earnings",
    color: "hsl(var(--chart-3))",
  },
  ctr: {
    label: "CTR",
    color: "hsl(var(--chart-4))",
  },
}

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState<{
    from: Date
    to: Date
  }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  })
  const [selectedMetric, setSelectedMetric] = useState("earnings")
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([])
  const [totalStats, setTotalStats] = useState({ impressions: 0, clicks: 0, earnings: 0, ctr: 0 })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchAnalyticsData()
  }, [dateRange])

  const fetchAnalyticsData = async () => {
    try {
      setIsLoading(true)

      const params = new URLSearchParams({
        from: dateRange.from.toISOString(),
        to: dateRange.to.toISOString()
      })

      const response = await fetch(`/api/publisher/analytics?${params}`)

      if (response.ok) {
        const data = await response.json()

        // Format data for charts
        const formattedData = data.data.map((item: any) => ({
          date: format(new Date(item.date), "MMM dd"),
          impressions: item.impressions,
          clicks: item.clicks,
          earnings: item.earnings,
          ctr: item.ctr
        }))

        setAnalyticsData(formattedData)
        setTotalStats(data.totals)
      } else {
        console.error('Failed to fetch analytics data')
        setAnalyticsData([])
      }
    } catch (error) {
      console.error("Failed to fetch analytics data:", error)
      setAnalyticsData([])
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

  return (
    <div className="flex-1 space-y-8 p-0">
      {/* Premium Header Section */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              Analytical <span className="text-brand">Insights</span>
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground font-medium max-w-lg">
              Precision metrics and real-time insights to maximize your inventory yield.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-10 px-4 text-xs font-bold rounded-xl border-border/60 hover:bg-brand/5 hover:text-brand transition-all">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    "Select Range"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 rounded-2xl border-border/40" align="end">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={(range) => {
                    if (range?.from && range?.to) {
                      setDateRange({ from: range.from, to: range.to })
                    }
                  }}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>

            <Button variant="outline" className="h-10 px-4 text-xs font-bold rounded-xl border-border/60 hover:bg-brand/5 transition-all">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
          </div>
        </div>

        {/* Unified Stats Grid */}
        <div className="grid gap-4 md:gap-6 grid-cols-2 md:grid-cols-4">
          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.1] text-brand">
              <DollarSign className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-bold uppercase text-brand tracking-widest">Revenue</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">{formatCurrency(totalStats.earnings)}</span>
              <p className="text-[10px] text-brand/60 font-medium truncate">Total for period</p>
            </div>
          </Card>

          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <Eye className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-bold uppercase text-muted-foreground tracking-widest">Reach</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">{formatNumber(totalStats.impressions)}</span>
              <p className="text-[10px] text-muted-foreground font-medium truncate">Total impressions</p>
            </div>
          </Card>

          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <MousePointer className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-bold uppercase text-muted-foreground tracking-widest">Engagement</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">{formatNumber(totalStats.clicks)}</span>
              <p className="text-[10px] text-muted-foreground font-medium truncate">Total clicks</p>
            </div>
          </Card>

          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <TrendingUp className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-bold uppercase text-muted-foreground tracking-widest">Efficiency</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">{totalStats.ctr?.toFixed(2) || '0.00'}%</span>
              <p className="text-[10px] text-muted-foreground font-medium truncate">Average CTR</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Main Performance Chart */}
      <Card className="border-border/40 bg-background/40 backdrop-blur-md rounded-3xl overflow-hidden">
        <CardHeader className="p-6 md:p-8 pb-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <CardTitle className="text-lg font-bold text-foreground">Trend Analysis</CardTitle>
              <CardDescription className="text-[11px] font-bold uppercase tracking-tight text-muted-foreground/80">
                Visualizing scale and growth patterns
              </CardDescription>
            </div>
            <Select value={selectedMetric} onValueChange={setSelectedMetric}>
              <SelectTrigger className="w-[180px] h-10 rounded-xl border-border/60 bg-background/50 text-xs font-bold uppercase tracking-widest">
                <SelectValue placeholder="Metric" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/40">
                <SelectItem value="earnings" className="text-xs font-bold uppercase tracking-widest">Revenue</SelectItem>
                <SelectItem value="impressions" className="text-xs font-bold uppercase tracking-widest">Reach</SelectItem>
                <SelectItem value="clicks" className="text-xs font-bold uppercase tracking-widest">Engagement</SelectItem>
                <SelectItem value="ctr" className="text-xs font-bold uppercase tracking-widest">Efficiency</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-6 md:p-8 pt-0">
          <div className="h-[400px] w-full mt-6">
            <ChartContainer config={chartConfig} className="h-full w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsData}>
                  <defs>
                    <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} vertical={false} />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontWeight: 700 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontWeight: 700 }}
                  />
                  <ChartTooltip
                    content={<ChartTooltipContent className="rounded-2xl border-border/40 bg-background/90 backdrop-blur-xl shadow-2xl" />}
                  />
                  <Area
                    type="monotone"
                    dataKey={selectedMetric}
                    stroke="var(--brand)"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorMetric)"
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>

      {/* Side-by-Side In-depth Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-border/40 bg-background/40 backdrop-blur-md rounded-3xl overflow-hidden group">
          <CardHeader className="p-6 pb-2">
            <CardTitle className="text-sm font-black text-foreground">Reach vs Conversion</CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase text-muted-foreground/60">Impressions & Clicks Overlay</CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="h-[280px] w-full mt-4">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.2} />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700 }} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="impressions" fill="var(--brand)" opacity={0.7} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="clicks" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-background/40 backdrop-blur-md rounded-3xl overflow-hidden">
          <CardHeader className="p-6 pb-2">
            <CardTitle className="text-sm font-black text-foreground">Engagement Quality</CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase text-muted-foreground/60">Average CTR Timeline</CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="h-[280px] w-full mt-4">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analyticsData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.2} />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700 }} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="ctr"
                      stroke="var(--brand)"
                      strokeWidth={3}
                      dot={{ r: 4, fill: "var(--brand)", strokeWidth: 2, stroke: "#fff" }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
