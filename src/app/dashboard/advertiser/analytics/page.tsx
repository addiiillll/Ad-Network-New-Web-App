"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  Calendar as CalendarIcon,
  Download,
  TrendingUp,
  Eye,
  MousePointer,
  DollarSign,
  Target,
  ArrowUpRight,
  Activity,
  BarChart3,
  Globe,
  Zap
} from "lucide-react"
import { motion } from "framer-motion"
import { format, subDays } from "date-fns"
import { AnalyticsData, CampaignPerformance, RegionData } from "@/lib/types"
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts"
import { toast } from "sonner"

const chartConfig = {
  spent: { label: "Spent", color: "hsl(var(--brand))" },
  impressions: { label: "Impressions", color: "hsl(var(--brand) / 0.6)" },
  clicks: { label: "Clicks", color: "hsl(var(--emerald-500))" },
  conversions: { label: "Conversions", color: "hsl(var(--amber-500))" },
}

export default function AdvertiserAnalyticsPage() {
  const [dateRange, setDateRange] = useState<{ from: Date, to: Date }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  })
  const [selectedMetric, setSelectedMetric] = useState("spent")
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([])
  const [campaignData, setCampaignData] = useState<CampaignPerformance[]>([])
  const [regionData, setRegionData] = useState<RegionData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchAnalyticsData()
  }, [dateRange])

  const fetchAnalyticsData = async () => {
    try {
      setIsLoading(true)
      const days = Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24))
      const response = await fetch(`/api/advertiser/analytics?days=${days}`)
      if (!response.ok) throw new Error("Failed to fetch analytics data")
      const data = await response.json()
      setAnalyticsData(data.analyticsData || [])
      setCampaignData(data.campaignPerformance || [])
      setRegionData(data.regionData || [])
    } catch (error) {
      console.error("Failed to fetch analytics data:", error)
      toast.error("Failed to load analytics data")
    } finally {
      setIsLoading(false)
    }
  }

  const totalStats = analyticsData.reduce(
    (acc, day) => ({
      spent: acc.spent + day.spent,
      impressions: acc.impressions + day.impressions,
      clicks: acc.clicks + day.clicks,
      conversions: acc.conversions + day.conversions,
    }),
    { spent: 0, impressions: 0, clicks: 0, conversions: 0 }
  )

  const avgCTR = totalStats.impressions > 0 ? (totalStats.clicks / totalStats.impressions) * 100 : 0
  const avgCostPerClick = totalStats.clicks > 0 ? totalStats.spent / totalStats.clicks : 0
  const avgCostPerConversion = totalStats.conversions > 0 ? totalStats.spent / totalStats.conversions : 0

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
      {/* ── Header Section ────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Intelligence Hub</h1>
              <div className="h-5 w-px bg-border/60 hidden sm:block" />
              <p className="text-xs font-bold text-brand uppercase tracking-[0.2em] hidden sm:block">Analytics</p>
            </div>
            <p className="text-muted-foreground text-xs md:text-sm font-medium">
              Real-time synchronization of performance metrics across all nodes.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="lg" className="h-11 px-6 rounded-2xl bg-background/50 border-border/40 font-bold uppercase text-[10px] tracking-widest hover:border-brand/30 transition-all flex items-center gap-2">
                  <CalendarIcon className="h-3.5 w-3.5 text-brand" />
                  {format(dateRange.from, "MMM dd")} - {format(dateRange.to, "MMM dd, yyyy")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 rounded-3xl border-border/40 shadow-2xl" align="end">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={(range) => range?.from && range?.to && setDateRange({ from: range.from, to: range.to })}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
            <Button variant="outline" size="icon" className="h-11 w-11 rounded-2xl bg-background/50 border-border/40 hover:bg-brand/5 hover:text-brand transition-all border-none">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ── Primary Stats ─────────────────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-4">
        {[
          { label: "Gross Investment", value: formatCurrency(totalStats.spent), sub: "+12.5% vs. prev", icon: DollarSign, color: "text-brand" },
          { label: "Market Reach", value: formatNumber(totalStats.impressions), sub: "+8.2% Reach", icon: Eye, color: "text-blue-500" },
          { label: "Signal Density", value: formatNumber(totalStats.clicks), sub: "+15.3% Volume", icon: MousePointer, color: "text-emerald-500" },
          { label: "Success Nodes", value: totalStats.conversions, sub: "+22.1% Alpha", icon: Target, color: "text-amber-500" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="border-border/40 bg-card/40 backdrop-blur-md rounded-2xl p-5 hover:border-brand/30 transition-all border-none shadow-sm">
              <div className="flex items-center justify-between mb-3 border-none">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{stat.label}</p>
                <stat.icon className={`h-3.5 w-3.5 ${stat.color} opacity-60`} />
              </div>
              <div className="space-y-1 border-none">
                <h3 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">{stat.value}</h3>
                <div className="flex items-center gap-1.5">
                  <ArrowUpRight className={`h-2.5 w-2.5 ${stat.color}`} />
                  <p className="text-[10px] font-medium text-muted-foreground uppercase">{stat.sub}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* ── Main Visualization ──────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="border-border/40 bg-card/30 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-foreground tracking-tight">Temporal Trends</h3>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest leading-relaxed">Cross-referenced performance metrics timeline.</p>
            </div>
            <div className="flex items-center gap-2 p-1 bg-background/50 rounded-2xl border border-border/20">
              {Object.entries(chartConfig).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => setSelectedMetric(key)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${selectedMetric === key
                      ? "bg-brand text-white shadow-lg shadow-brand/20"
                      : "text-muted-foreground hover:bg-muted/40"
                    }`}
                >
                  {config.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[400px] w-full">
            <ChartContainer config={chartConfig} className="h-full w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsData}>
                  <defs>
                    <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartConfig[selectedMetric as keyof typeof chartConfig]?.color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={chartConfig[selectedMetric as keyof typeof chartConfig]?.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.1)" vertical={false} />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fontWeight: 600, fill: 'hsl(var(--muted-foreground))' }}
                    dy={10}
                    tickFormatter={(value: string) => format(new Date(value), 'MMM dd')}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fontWeight: 600, fill: 'hsl(var(--muted-foreground))' }}
                    dx={-10}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey={selectedMetric}
                    stroke={chartConfig[selectedMetric as keyof typeof chartConfig]?.color}
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorMetric)"
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </Card>
      </motion.div>

      {/* ── Secondary Analytics ────────────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Core Distribution */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <Card className="h-full border-border/40 bg-card/40 backdrop-blur-md rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">Directive Performance</h3>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Efficiency by campaign.</p>
              </div>
              <BarChart3 className="h-4 w-4 text-brand/40" />
            </div>
            <div className="h-[300px]">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={campaignData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.1)" vertical={false} />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 9, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 9, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="conversions"
                      fill="hsl(var(--brand))"
                      radius={[6, 6, 0, 0]}
                      barSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </Card>
        </motion.div>

        {/* Efficiency Metrics */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="h-full border-border/40 bg-card/40 backdrop-blur-md rounded-3xl p-6 shadow-sm border-none">
            <div className="flex items-center justify-between mb-8">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">Efficiency Index</h3>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Cost vs conversion density.</p>
              </div>
              <Activity className="h-4 w-4 text-brand/40" />
            </div>
            <div className="space-y-6">
              {[
                { label: "Signal Density (CTR)", value: `${avgCTR.toFixed(2)}%`, icon: Zap, color: "text-brand" },
                { label: "Unit Cost (CPC)", value: formatCurrency(avgCostPerClick), icon: MousePointer, color: "text-blue-500" },
                { label: "Success Cost (CPA)", value: formatCurrency(avgCostPerConversion), icon: Target, color: "text-emerald-500" },
                { label: "Success Ratio", value: `${((totalStats.conversions / totalStats.clicks) * 100).toFixed(2)}%`, icon: TrendingUp, color: "text-amber-500" },
              ].map((m) => (
                <div key={m.label} className="flex items-center justify-between p-4 rounded-2xl bg-muted/20 border border-border/10 group hover:border-brand/40 transition-all border-none shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-xl bg-background border border-border/40 flex items-center justify-center ${m.color} group-hover:scale-110 transition-transform shadow-sm`}>
                      <m.icon className="h-4 w-4" />
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{m.label}</p>
                  </div>
                  <p className="text-sm font-black text-foreground">{m.value}</p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ── Global Impact ────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="border-border/40 bg-card/40 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-foreground">Global Signal Distribution</h3>
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest leading-relaxed">Geographic allocation of investment data.</p>
            </div>
            <Globe className="h-5 w-5 text-brand opacity-60" />
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="h-[250px] flex items-center justify-center">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={regionData}
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="spent"
                    >
                      {regionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0)" />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>

            <div className="space-y-4">
              {regionData.map((r, i) => (
                <div key={r.region} className="flex items-center justify-between p-4 rounded-2xl bg-background/40 border border-border/40 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <p className="text-xs font-bold text-foreground uppercase tracking-wider">{r.region}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">{formatCurrency(r.spent)}</p>
                    <p className="text-[9px] font-medium text-muted-foreground uppercase">{((r.spent / totalStats.spent) * 100).toFixed(1)}% Weight</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

const COLORS = ['hsl(var(--brand))', 'hsl(var(--emerald-500))', 'hsl(var(--amber-500))', 'hsl(var(--blue-500))', 'hsl(var(--rose-500))']
