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
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer,
  Legend
} from "recharts"
import { CalendarIcon, Download, TrendingUp, Eye, MousePointer, DollarSign, Target } from "lucide-react"
import { format, subDays } from "date-fns"
import { AnalyticsData, CampaignPerformance, RegionData } from "@/lib/types"
import { toast } from "sonner"

const chartConfig = {
  spent: {
    label: "Spent",
    color: "hsl(var(--chart-1))",
  },
  impressions: {
    label: "Impressions",
    color: "hsl(var(--chart-2))",
  },
  clicks: {
    label: "Clicks",
    color: "hsl(var(--chart-3))",
  },
  conversions: {
    label: "Conversions",
    color: "hsl(var(--chart-4))",
  },
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

export default function AdvertiserAnalyticsPage() {
  const [dateRange, setDateRange] = useState<{
    from: Date
    to: Date
  }>({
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

      if (!response.ok) {
        throw new Error("Failed to fetch analytics data")
      }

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
      <div className="flex-1 space-y-12 p-8 pt-6">
        {/* Header */}
        <div className="flex flex-col space-y-6 md:flex-row md:items-center md:justify-between md:space-y-0">
          <div>
            <h1 className="text-4xl sm:text-5xl lg:text-5xl font-light tracking-tight leading-tight text-foreground mb-8">
              Campaign <span className="text-balance">Analytics</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Detailed performance insights for your advertising campaigns.
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="lg" className="w-[320px] justify-start text-left font-normal px-6 py-4 text-base">
                  <CalendarIcon className="mr-3 h-5 w-5" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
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
            
            <Button variant="outline" size="lg" className="px-6 py-4">
              <Download className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">Total Spent</CardTitle>
              <DollarSign className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{formatCurrency(totalStats.spent)}</div>
              <p className="text-muted-foreground">
                +12.5% from last period
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">Impressions</CardTitle>
              <Eye className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{formatNumber(totalStats.impressions)}</div>
              <p className="text-muted-foreground">
                +8.2% from last period
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">Clicks</CardTitle>
              <MousePointer className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{formatNumber(totalStats.clicks)}</div>
              <p className="text-muted-foreground">
                +15.3% from last period
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">Conversions</CardTitle>
              <Target className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{totalStats.conversions}</div>
              <p className="text-muted-foreground">
                +22.1% from last period
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Performance Chart */}
        <Card className="border-border/50">
          <CardHeader className="pb-6">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-light text-foreground">Performance Trends</CardTitle>
                <CardDescription className="text-lg text-muted-foreground leading-relaxed">
                  Track your advertising performance over time
                </CardDescription>
              </div>
              <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                <SelectTrigger className="w-[200px] py-3 text-base">
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spent">Spent</SelectItem>
                  <SelectItem value="impressions">Impressions</SelectItem>
                  <SelectItem value="clicks">Clicks</SelectItem>
                  <SelectItem value="conversions">Conversions</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey={selectedMetric}
                    stroke={chartConfig[selectedMetric as keyof typeof chartConfig]?.color}
                    fill={chartConfig[selectedMetric as keyof typeof chartConfig]?.color}
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Campaign Performance & Regional Distribution */}
        <div className="grid gap-8 md:grid-cols-2">
          <Card className="border-border/50">
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl font-light text-foreground">Campaign Performance</CardTitle>
              <CardDescription className="text-lg text-muted-foreground leading-relaxed">Compare performance across campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={campaignData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="conversions" fill={chartConfig.conversions.color} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl font-light text-foreground">Regional Distribution</CardTitle>
              <CardDescription className="text-lg text-muted-foreground leading-relaxed">Spending by geographic region</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={regionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ region, percent }) => `${region} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="spent"
                    >
                      {regionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="grid gap-8 md:grid-cols-3">
          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl font-light text-foreground">Cost Efficiency</CardTitle>
              <CardDescription className="text-lg text-muted-foreground leading-relaxed">Average costs and efficiency metrics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-between">
                <span className="text-base font-medium text-foreground">Average CTR</span>
                <span className="text-base text-foreground">{avgCTR.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-base font-medium text-foreground">Cost per Click</span>
                <span className="text-base text-foreground">{formatCurrency(avgCostPerClick)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-base font-medium text-foreground">Cost per Conversion</span>
                <span className="text-base text-foreground">{formatCurrency(avgCostPerConversion)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-base font-medium text-foreground">Conversion Rate</span>
                <span className="text-base text-foreground">{((totalStats.conversions / totalStats.clicks) * 100).toFixed(2)}%</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl font-light text-foreground">Top Performing Campaign</CardTitle>
              <CardDescription className="text-lg text-muted-foreground leading-relaxed">Best campaign by conversion rate</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="text-base font-medium text-foreground">Summer Sale Campaign</h4>
                <p className="text-muted-foreground">5.04% conversion rate</p>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between text-base">
                  <span className="text-foreground">Conversions</span>
                  <span className="text-foreground">45</span>
                </div>
                <div className="flex justify-between text-base">
                  <span className="text-foreground">Spent</span>
                  <span className="text-foreground">{formatCurrency(687.50)}</span>
                </div>
                <div className="flex justify-between text-base">
                  <span className="text-foreground">ROI</span>
                  <span className="text-green-600 font-medium">+234%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl font-light text-foreground">Optimization Suggestions</CardTitle>
              <CardDescription className="text-lg text-muted-foreground leading-relaxed">Recommendations to improve performance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-base font-medium text-foreground">Increase budget for Summer Sale</p>
                    <p className="text-muted-foreground">High conversion rate campaign</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-base font-medium text-foreground">Optimize Product Launch ads</p>
                    <p className="text-muted-foreground">Lower than average CTR</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-base font-medium text-foreground">Expand to Asia Pacific</p>
                    <p className="text-muted-foreground">Untapped market potential</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
  )
}
