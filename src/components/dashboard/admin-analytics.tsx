"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts"
import { Globe, Users, Eye, MousePointer, TrendingUp, Shield, Clock, Smartphone } from "lucide-react"

interface PublisherMetrics {
  totalViews: number
  uniqueSessions: number
  qualityScore: number
  botTraffic: number
  avgDuration: number
  bounceRate: number
}

interface Publisher {
  id: string
  name: string
  email: string
  websiteName: string
  websiteUrl: string
  category: string
  region: string
  isVerified: boolean
  domain?: string
  monthlyTraffic: number
  balance: number
  createdAt: string
  metrics?: PublisherMetrics
}

interface TrafficInsight {
  id: string
  pageUrl: string
  referrerDomain?: string
  countryCode?: string
  deviceType?: string
  browserFamily?: string
  viewDuration: number
  scrollDepth: number
  isBot: boolean
  timestamp: string
}

interface AnalyticsData {
  publishers?: Publisher[]
  publisher?: Publisher
  metrics?: any[]
  recentInsights?: TrafficInsight[]
  summary?: {
    totalPublishers: number
    verifiedPublishers: number
    totalViews: number
    avgQualityScore: number
  }
}

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

export default function AdminAnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData>({})
  const [selectedPublisher, setSelectedPublisher] = useState<string>("")
  const [timeRange, setTimeRange] = useState("7")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [selectedPublisher, timeRange])

  const fetchAnalytics = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams({ days: timeRange })
      if (selectedPublisher) {
        params.append('publisherId', selectedPublisher)
      }

      const response = await fetch(`/api/admin/analytics?${params}`)
      if (response.ok) {
        const analyticsData = await response.json()
        setData(analyticsData)
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}m ${remainingSeconds}s`
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Publisher Analytics</h1>
          <p className="text-muted-foreground">Monitor real-time traffic and quality metrics</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Last 24h</SelectItem>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedPublisher} onValueChange={setSelectedPublisher}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="All Publishers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Publishers</SelectItem>
              {data.publishers?.map((publisher) => (
                <SelectItem key={publisher.id} value={publisher.id}>
                  {publisher.websiteName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Overview Cards */}
      {data.summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Publishers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.summary.totalPublishers}</div>
              <p className="text-xs text-muted-foreground">
                {data.summary.verifiedPublishers} verified
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.summary.totalViews.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Last {timeRange} days
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Quality Score</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(data.summary.avgQualityScore)}</div>
              <p className="text-xs text-muted-foreground">
                Out of 100
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Verification Rate</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Math.round((data.summary.verifiedPublishers / data.summary.totalPublishers) * 100)}%
              </div>
              <p className="text-xs text-muted-foreground">
                Domains verified
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="publishers">Publishers</TabsTrigger>
          <TabsTrigger value="realtime">Real-time</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {data.metrics && data.metrics.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Traffic Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data.metrics}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line isAnimationActive={false} type="monotone" dataKey="totalViews" stroke="var(--chart-1)" />
                      <Line isAnimationActive={false} type="monotone" dataKey="uniqueSessions" stroke="var(--chart-3)" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quality Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data.metrics}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Bar isAnimationActive={false} dataKey="qualityScore" fill="var(--chart-1)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="publishers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Publisher Performance</CardTitle>
              <CardDescription>Traffic quality and verification status</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Publisher</TableHead>
                    <TableHead>Domain</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Quality Score</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Bot Traffic</TableHead>
                    <TableHead>Avg Duration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.publishers?.map((publisher) => (
                    <TableRow key={publisher.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{publisher.websiteName}</div>
                          <div className="text-sm text-muted-foreground">{publisher.name}</div>
                        </div>
                      </TableCell>
                      <TableCell>{publisher.domain || publisher.websiteUrl}</TableCell>
                      <TableCell>
                        <Badge variant={publisher.isVerified ? "default" : "secondary"}>
                          {publisher.isVerified ? "Verified" : "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {publisher.metrics?.qualityScore ? (
                          <Badge variant={publisher.metrics.qualityScore > 70 ? "default" : "destructive"}>
                            {publisher.metrics.qualityScore}
                          </Badge>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>{publisher.metrics?.totalViews?.toLocaleString() || "-"}</TableCell>
                      <TableCell>
                        {publisher.metrics?.botTraffic ? `${publisher.metrics.botTraffic.toFixed(1)}%` : "-"}
                      </TableCell>
                      <TableCell>
                        {publisher.metrics?.avgDuration ? formatDuration(publisher.metrics.avgDuration) : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="realtime" className="space-y-4">
          {data.recentInsights && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Device Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={Object.entries(
                          data.recentInsights.reduce((acc, insight) => {
                            acc[insight.deviceType || 'unknown'] = (acc[insight.deviceType || 'unknown'] || 0) + 1
                            return acc
                          }, {} as Record<string, number>)
                        ).map(([device, count]) => ({ device, count }))}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry: any) => `${entry.device} ${(entry.percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="var(--chart-1)"
                        dataKey="count"
                      >
                        {Object.entries(
                          data.recentInsights.reduce((acc, insight) => {
                            acc[insight.deviceType || 'unknown'] = (acc[insight.deviceType || 'unknown'] || 0) + 1
                            return acc
                          }, {} as Record<string, number>)
                        ).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Last 24 hours</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {data.recentInsights.slice(0, 10).map((insight) => (
                      <div key={insight.id} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <Smartphone className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="text-sm font-medium">
                              {new URL(insight.pageUrl).pathname}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {insight.deviceType} • {insight.browserFamily} • {insight.countryCode}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm">{formatDuration(insight.viewDuration)}</div>
                          <div className="text-xs text-muted-foreground">
                            {insight.scrollDepth}% scroll
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}