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
    <div className="flex-1 space-y-12 p-8 pt-6">
        {/* Header */}
        <div className="flex flex-col space-y-6 md:flex-row md:items-center md:justify-between md:space-y-0">
          <div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight leading-tight text-foreground mb-8">
              Analytics <span className="text-balance">Dashboard</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Detailed performance metrics and insights for your ad spaces to optimize revenue.
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="lg" className="w-[320px] justify-start text-left font-normal px-8 py-4 text-lg bg-transparent">
                  <CalendarIcon className="mr-2 h-5 w-5" />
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
            
            <Button variant="outline" size="lg" className="px-8 py-4 text-lg font-medium bg-transparent">
              <Download className="h-5 w-5 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">Total Earnings</CardTitle>
              <DollarSign className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{formatCurrency(totalStats.earnings)}</div>
              <p className="text-muted-foreground">
                {isLoading ? 'Loading...' : 'Total for selected period'}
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
                {isLoading ? 'Loading...' : 'Total for selected period'}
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
                {isLoading ? 'Loading...' : 'Total for selected period'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">Average CTR</CardTitle>
              <TrendingUp className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{totalStats.ctr?.toFixed(2) || '0.00'}%</div>
              <p className="text-muted-foreground">
                {isLoading ? 'Loading...' : 'Average for selected period'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Chart */}
        <Card className="border-border/50">
          <CardHeader className="pb-6">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-light text-foreground">Performance Trends</CardTitle>
                <CardDescription className="text-lg text-muted-foreground leading-relaxed">
                  Track your ad performance over time
                </CardDescription>
              </div>
              <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                <SelectTrigger className="w-[200px] py-3 text-base">
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="earnings">Earnings</SelectItem>
                  <SelectItem value="impressions">Impressions</SelectItem>
                  <SelectItem value="clicks">Clicks</SelectItem>
                  <SelectItem value="ctr">CTR</SelectItem>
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

        {/* Detailed Charts */}
        <div className="grid gap-8 md:grid-cols-2">
          <Card className="border-border/50">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl font-medium text-foreground">Impressions vs Clicks</CardTitle>
              <CardDescription className="text-base text-muted-foreground leading-relaxed">Daily comparison of impressions and clicks</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="impressions" fill={chartConfig.impressions.color} />
                    <Bar dataKey="clicks" fill={chartConfig.clicks.color} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl font-medium text-foreground">Click-Through Rate</CardTitle>
              <CardDescription className="text-base text-muted-foreground leading-relaxed">CTR trend over selected period</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analyticsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="ctr"
                      stroke={chartConfig.ctr.color}
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
    </div>
  )
}
