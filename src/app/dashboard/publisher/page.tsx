"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  DollarSign, 
  Eye, 
  MousePointer, 
  TrendingUp, 
  Globe, 
  Users,
  Calendar,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react"
import { toast } from "sonner"
import { VerificationStatus } from "@/components/VerificationStatus"
import { DashboardLocationPrompt } from "@/components/DashboardLocationPrompt"

interface PublisherStats {
  totalEarnings: number
  todayEarnings: number
  totalImpressions: number
  todayImpressions: number
  totalClicks: number
  todayClicks: number
  ctr: number
  activeAdSpaces: number
  pendingPayment: number
  adminVerified: boolean
  adminVerifiedAt?: Date | null
  adminNotes?: string | null
}

interface RecentActivity {
  id: string
  type: "impression" | "click" | "earning"
  amount?: number
  timestamp: Date
  adSpaceName: string
}

export default function PublisherDashboardPage() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<PublisherStats>({
    totalEarnings: 0,
    todayEarnings: 0,
    totalImpressions: 0,
    todayImpressions: 0,
    totalClicks: 0,
    todayClicks: 0,
    ctr: 0,
    activeAdSpaces: 0,
    pendingPayment: 0,
    adminVerified: false,
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/publisher/dashboard")
      
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)

        // Convert timestamp strings to Date objects
        const activityWithDates = (data.recentActivity || []).map((activity: any) => ({
          ...activity,
          timestamp: new Date(activity.timestamp)
        }))
        setRecentActivity(activityWithDates)
      } else {
        // Handle error case - set default values
        console.error("Failed to fetch publisher dashboard data")
        setStats({
          totalEarnings: 0,
          todayEarnings: 0,
          totalImpressions: 0,
          todayImpressions: 0,
          totalClicks: 0,
          todayClicks: 0,
          ctr: 0,
          activeAdSpaces: 0,
          pendingPayment: 0,
          adminVerified: false,
        })
        
        setRecentActivity([])
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
      toast.error("Failed to load dashboard data")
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

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "earning":
        return <DollarSign className="h-4 w-4 text-green-500" />
      case "click":
        return <MousePointer className="h-4 w-4 text-blue-500" />
      case "impression":
        return <Eye className="h-4 w-4 text-purple-500" />
      default:
        return <TrendingUp className="h-4 w-4" />
    }
  }

  const getChangeIndicator = (current: number, previous: number) => {
    const change = ((current - previous) / previous) * 100
    const isPositive = change > 0
    
    return (
      <div className={`flex items-center text-sm ${isPositive ? "text-green-600" : "text-red-600"}`}>
        {isPositive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
        {Math.abs(change).toFixed(1)}%
      </div>
    )
  }

  if (!session || session.user.role !== "PUBLISHER") {
    return <div>Access denied</div>
  }

  return (
    <div className="flex-1 space-y-12 p-8 pt-6">
        {/* Location Prompt */}
        <DashboardLocationPrompt />
        
        {/* Welcome Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl sm:text-5xl lg:text-5xl font-light tracking-tight leading-tight text-foreground mb-8">
              Dashboard <span className="text-balance">Overview</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Track your website monetization performance and maximize your revenue potential.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <span className="text-base text-muted-foreground">
              {new Date().toLocaleDateString("en-US", { 
                weekday: "long", 
                year: "numeric", 
                month: "long", 
                day: "numeric" 
              })}
            </span>
          </div>
        </div>

        {/* Verification Status */}
        <VerificationStatus 
          adminVerified={stats.adminVerified}
          adminVerifiedAt={stats.adminVerifiedAt}
          adminNotes={stats.adminNotes}
          type="publisher"
        />

        {/* Stats Cards */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">Total Earnings</CardTitle>
              <DollarSign className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{formatCurrency(stats.totalEarnings)}</div>
              <p className="text-muted-foreground">
                Today: {formatCurrency(stats.todayEarnings)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">Impressions</CardTitle>
              <Eye className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{formatNumber(stats.totalImpressions)}</div>
              <p className="text-muted-foreground">
                Today: {formatNumber(stats.todayImpressions)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">Clicks</CardTitle>
              <MousePointer className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{formatNumber(stats.totalClicks)}</div>
              <p className="text-muted-foreground">
                Today: {formatNumber(stats.todayClicks)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">CTR</CardTitle>
              <TrendingUp className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{stats.ctr}%</div>
              <p className="text-muted-foreground">
                Click-through rate
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & Status */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-xl font-medium text-foreground">
                <Globe className="h-6 w-6" />
                Ad Spaces
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-4">{stats.activeAdSpaces}</div>
              <p className="text-muted-foreground mb-6 leading-relaxed">Active ad spaces</p>
              <Button size="lg" className="w-full px-8 py-4 text-lg font-medium">
                Manage Ad Spaces
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-xl font-medium text-foreground">
                <DollarSign className="h-6 w-6" />
                Pending Payment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-4">{formatCurrency(stats.pendingPayment)}</div>
              <p className="text-muted-foreground mb-6 leading-relaxed">Ready for payout</p>
              <Button variant="outline" size="lg" className="w-full px-8 py-4 text-lg font-medium bg-transparent">
                Request Payout
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-medium text-foreground">Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between text-base">
                  <span className="text-foreground">Revenue Goal</span>
                  <span className="text-foreground font-medium">78%</span>
                </div>
                <Progress value={78} className="h-3" />
                <p className="text-muted-foreground leading-relaxed">
                  {formatCurrency(stats.totalEarnings)} of $1,600 monthly goal
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="border-border/50">
          <CardHeader className="pb-6">
            <CardTitle className="text-2xl font-light text-foreground">Recent Activity</CardTitle>
            <CardDescription className="text-lg text-muted-foreground leading-relaxed">
              Latest impressions, clicks, and earnings from your ad spaces
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between py-4 border-b border-border/30 last:border-0">
                    <div className="flex items-center space-x-4">
                      {getActivityIcon(activity.type)}
                      <div>
                        <p className="text-base font-medium text-foreground">
                          {activity.type === "earning" && `Earned ${formatCurrency(activity.amount!)}`}
                          {activity.type === "click" && "New click"}
                          {activity.type === "impression" && "New impression"}
                        </p>
                        <p className="text-muted-foreground">
                          {activity.adSpaceName} • {activity.timestamp instanceof Date && !isNaN(activity.timestamp.getTime())
                            ? activity.timestamp.toLocaleTimeString()
                            : 'Invalid time'}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-sm px-3 py-1">
                      {activity.type}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8 text-lg">
                  No recent activity
                </p>
              )}
            </div>
          </CardContent>
        </Card>
    </div>
  )
}
