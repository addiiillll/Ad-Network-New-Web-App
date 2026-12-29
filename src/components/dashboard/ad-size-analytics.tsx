"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Eye,
  MousePointer,
  IndianRupee,
  Monitor,
  Smartphone,
  Star
} from "lucide-react"
import { formatAdSizeDisplay, IAB_AD_SIZES } from "@/lib/ad-sizes"
import { getAdSizePerformance } from "@/lib/ad-size-utils"
import { AdSizeType } from "@/lib/types"

interface AdSizeMetrics {
  sizeType: AdSizeType
  sizeName: string
  width: number
  height: number
  impressions: number
  clicks: number
  conversions: number
  revenue: number
  ctr: number
  fillRate: number
  isPopular: boolean
  isMobile: boolean
}

interface AdSizeAnalyticsProps {
  data: AdSizeMetrics[]
  timeRange: string
}

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

export function AdSizeAnalytics({ data, timeRange }: AdSizeAnalyticsProps) {
  // Calculate totals
  const totals = data.reduce((acc, item) => ({
    impressions: acc.impressions + item.impressions,
    clicks: acc.clicks + item.clicks,
    revenue: acc.revenue + item.revenue,
  }), { impressions: 0, clicks: 0, revenue: 0 })

  // Sort data by revenue for charts
  const sortedByRevenue = [...data].sort((a, b) => b.revenue - a.revenue)
  const topPerformers = sortedByRevenue.slice(0, 10)

  // Group by device type
  const desktopSizes = data.filter(item => !item.isMobile)
  const mobileSizes = data.filter(item => item.isMobile)

  // Calculate performance metrics
  const performanceData = data.map(item => {
    const expectedPerformance = getAdSizePerformance(item.sizeType)
    const actualCTR = item.ctr
    const expectedCTR = expectedPerformance.ctr
    const performance = actualCTR / expectedCTR

    return {
      ...item,
      performanceScore: performance,
      expectedCTR,
      performanceStatus: performance > 1.1 ? 'excellent' : performance > 0.9 ? 'good' : 'needs-improvement'
    }
  }).sort((a, b) => b.performanceScore - a.performanceScore)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-IN").format(num)
  }

  const getPerformanceBadge = (status: string) => {
    switch (status) {
      case 'excellent':
        return <Badge className="bg-success/12 text-success">Excellent</Badge>
      case 'good':
        return <Badge className="bg-info/12 text-info">Good</Badge>
      default:
        return <Badge className="bg-warning/12 text-warning">Needs Improvement</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Ad Sizes</CardTitle>
            <Monitor className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.length}</div>
            <p className="text-xs text-muted-foreground">
              {desktopSizes.length} desktop, {mobileSizes.length} mobile
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Impressions</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(totals.impressions)}</div>
            <p className="text-xs text-muted-foreground">
              Across all ad sizes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(totals.clicks)}</div>
            <p className="text-xs text-muted-foreground">
              {totals.impressions > 0 ? ((totals.clicks / totals.impressions) * 100).toFixed(2) : 0}% overall CTR
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totals.revenue)}</div>
            <p className="text-xs text-muted-foreground">
              From all ad sizes
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="device">Device Split</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Ad Size Performance Analysis</CardTitle>
              <CardDescription>
                Comparing actual vs expected performance for each ad size
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {performanceData.slice(0, 10).map((item, index) => {
                  const adSize = IAB_AD_SIZES.find(size => size.name === item.sizeType)
                  return (
                    <div key={item.sizeType} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-medium text-sm">
                          {index + 1}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium">
                              {adSize ? formatAdSizeDisplay(adSize) : item.sizeName}
                            </h4>
                            {item.isPopular && <Star className="w-4 h-4 text-warning" />}
                            {item.isMobile && <Smartphone className="w-4 h-4 text-info" />}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            CTR: {item.ctr.toFixed(2)}% (Expected: {item.expectedCTR.toFixed(2)}%)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(item.revenue)}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatNumber(item.impressions)} impressions
                          </p>
                        </div>
                        {getPerformanceBadge(item.performanceStatus)}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Ad Size</CardTitle>
              <CardDescription>
                Top performing ad sizes by revenue generation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={topPerformers}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="sizeName"
                    angle={-45}
                    textAnchor="end"
                    height={100}
                  />
                  <YAxis />
                  <Tooltip
                    formatter={(value: any) => [formatCurrency(Number(value)), 'Revenue']}
                  />
                  <Bar isAnimationActive={false} dataKey="revenue" fill="var(--chart-1)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="device" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="w-5 h-5" />
                  Desktop Ad Sizes
                </CardTitle>
                <CardDescription>
                  Performance of desktop ad formats
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {desktopSizes.slice(0, 5).map((item) => (
                    <div key={item.sizeType} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{item.sizeName}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.width} × {item.height}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(item.revenue)}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.ctr.toFixed(2)}% CTR
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5" />
                  Mobile Ad Sizes
                </CardTitle>
                <CardDescription>
                  Performance of mobile ad formats
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mobileSizes.slice(0, 5).map((item) => (
                    <div key={item.sizeType} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{item.sizeName}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.width} × {item.height}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(item.revenue)}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.ctr.toFixed(2)}% CTR
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-success" />
                  Top Performers
                </CardTitle>
                <CardDescription>
                  Ad sizes exceeding expectations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {performanceData
                    .filter(item => item.performanceStatus === 'excellent')
                    .slice(0, 5)
                    .map((item) => (
                      <div key={item.sizeType} className="flex items-center justify-between p-3 bg-success/12 rounded-lg">
                        <div>
                          <p className="font-medium text-success">{item.sizeName}</p>
                          <p className="text-sm text-success">
                            {((item.performanceScore - 1) * 100).toFixed(0)}% above expected
                          </p>
                        </div>
                        <Badge className="bg-success/12 text-success">
                          Scale Up
                        </Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-warning" />
                  Needs Optimization
                </CardTitle>
                <CardDescription>
                  Ad sizes underperforming expectations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {performanceData
                    .filter(item => item.performanceStatus === 'needs-improvement')
                    .slice(0, 5)
                    .map((item) => (
                      <div key={item.sizeType} className="flex items-center justify-between p-3 bg-warning/12 rounded-lg">
                        <div>
                          <p className="font-medium text-warning">{item.sizeName}</p>
                          <p className="text-sm text-warning">
                            {((1 - item.performanceScore) * 100).toFixed(0)}% below expected
                          </p>
                        </div>
                        <Badge className="bg-warning/12 text-warning">
                          Optimize
                        </Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}