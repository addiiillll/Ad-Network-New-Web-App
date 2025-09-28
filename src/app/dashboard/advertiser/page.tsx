"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

import {
  DollarSign,
  Eye,
  MousePointer,
  TrendingUp,
  Megaphone,
  Target,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  Plus,
  Play,
  Pause,
  BarChart3
} from "lucide-react"
import { toast } from "sonner"
import { AdvertiserStats, Campaign } from "@/lib/types"
import { VerificationStatus } from "@/components/VerificationStatus"
import { DashboardLocationPrompt } from "@/components/DashboardLocationPrompt"

export default function AdvertiserDashboardPage() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<AdvertiserStats>({
    totalSpent: 0,
    todaySpent: 0,
    totalImpressions: 0,
    todayImpressions: 0,
    totalClicks: 0,
    todayClicks: 0,
    ctr: 0,
    activeCampaigns: 0,
    remainingBudget: 0,
    conversions: 0,
    costPerConversion: 0,
    adminVerified: false,
    adminVerifiedAt: null,
    adminNotes: null,
  })
  const [recentCampaigns, setRecentCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)

      // Fetch dashboard data from API
      const response = await fetch("/api/advertiser/dashboard")

      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data")
      }

      const data = await response.json()

      setStats(data.stats)
      setRecentCampaigns(data.recentCampaigns || [])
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-green-100 text-green-800"><Play className="w-3 h-3 mr-1" />Active</Badge>
      case "PAUSED":
        return <Badge className="bg-yellow-100 text-yellow-800"><Pause className="w-3 h-3 mr-1" />Paused</Badge>
      case "DRAFT":
        return <Badge variant="secondary">Draft</Badge>
      case "COMPLETED":
        return <Badge className="bg-blue-100 text-blue-800">Completed</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  if (!session || session.user.role !== "ADVERTISER") {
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
              Campaign <span className="text-balance">Overview</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Monitor your advertising performance and maximize your campaign ROI.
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
          type="advertiser"
        />

        {/* Stats Cards */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-foreground">Total Spent</CardTitle>
              <DollarSign className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-2">{formatCurrency(stats.totalSpent)}</div>
              <p className="text-muted-foreground">
                Today: {formatCurrency(stats.todaySpent)}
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
                <Megaphone className="h-6 w-6" />
                Active Campaigns
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-4">{stats.activeCampaigns}</div>
              <p className="text-muted-foreground mb-6 leading-relaxed">Currently running</p>
              <Link href="/dashboard/advertiser/campaigns">
                <Button size="lg" className="w-full px-8 py-4 text-lg font-medium">
                  Manage Campaigns
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-xl font-medium text-foreground">
                <DollarSign className="h-6 w-6" />
                Remaining Budget
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-foreground mb-4">{formatCurrency(stats.remainingBudget)}</div>
              <p className="text-muted-foreground mb-6 leading-relaxed">Available to spend</p>
              <Link href="/dashboard/advertiser/billing">
                <Button variant="outline" size="lg" className="w-full px-8 py-4 text-lg font-medium bg-transparent">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Funds
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-medium text-foreground">Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between text-base">
                  <span className="text-foreground">Budget Utilization</span>
                  <span className="text-foreground font-medium">63%</span>
                </div>
                <Progress value={63} className="h-3" />
                <p className="text-muted-foreground leading-relaxed">
                  {formatCurrency(stats.totalSpent)} of {formatCurrency(stats.totalSpent + stats.remainingBudget)} total budget
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Campaigns */}
        <Card className="border-border/50">
          <CardHeader className="pb-6">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-light text-foreground">Recent Campaigns</CardTitle>
                <CardDescription className="text-lg text-muted-foreground leading-relaxed">
                  Your latest advertising campaigns and their performance
                </CardDescription>
              </div>
              <Link href="/dashboard/advertiser/campaigns/create">
                <Button size="lg" className="px-8 py-4 text-lg font-medium">
                  <PlusCircle className="mr-2 h-5 w-5" />
                  Create Campaign
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentCampaigns.length > 0 ? (
                recentCampaigns.map((campaign) => (
                  <div key={campaign.id} className="flex items-center justify-between py-4 border-b border-border/30 last:border-0">
                    <div className="flex items-center space-x-4">
                      <div>
                        <h4 className="text-base font-medium text-foreground">{campaign.name}</h4>
                        <p className="text-muted-foreground">
                          Budget: {formatCurrency(campaign.budget)} • Spent: {formatCurrency(campaign.spent || 0)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-base font-medium text-foreground">{formatNumber(campaign.impressions || 0)} impressions</p>
                        <p className="text-muted-foreground">{campaign.ctr || 0}% CTR</p>
                      </div>
                      {getStatusBadge(campaign.status)}
                      <Link href={`/dashboard/advertiser/campaigns/${campaign.id}`}>
                        <Button variant="outline" size="lg" className="px-6 py-3 text-base font-medium">
                          <BarChart3 className="mr-2 h-4 w-4" />
                          View
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <Megaphone className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
                  <h3 className="text-2xl font-light text-foreground mb-4">No campaigns yet</h3>
                  <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                    Create your first campaign to start advertising
                  </p>
                  <Link href="/dashboard/advertiser/campaigns/create">
                    <Button size="lg" className="px-8 py-4 text-lg font-medium">
                      <PlusCircle className="mr-2 h-5 w-5" />
                      Create Your First Campaign
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Performance Insights */}
        <div className="grid gap-8 md:grid-cols-2">
          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl font-light text-foreground">Conversion Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-between">
                  <span className="text-base font-medium text-foreground">Total Conversions</span>
                  <span className="text-base text-foreground">{stats.conversions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-base font-medium text-foreground">Cost per Conversion</span>
                  <span className="text-base text-foreground">{formatCurrency(stats.costPerConversion)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-base font-medium text-foreground">Conversion Rate</span>
                  <span className="text-base text-foreground">{((stats.conversions / stats.totalClicks) * 100).toFixed(2)}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:border-border transition-colors">
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl font-light text-foreground">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Link href="/dashboard/advertiser/campaigns/create">
                  <Button className="w-full justify-start px-6 py-4 text-base font-medium" variant="outline">
                    <PlusCircle className="mr-3 h-5 w-5" />
                    Create New Campaign
                  </Button>
                </Link>
                <Link href="/dashboard/advertiser/ads">
                  <Button className="w-full justify-start px-6 py-4 text-base font-medium" variant="outline">
                    <Target className="mr-3 h-5 w-5" />
                    Manage Ads
                  </Button>
                </Link>
                <Link href="/dashboard/advertiser/analytics">
                  <Button className="w-full justify-start px-6 py-4 text-base font-medium" variant="outline">
                    <BarChart3 className="mr-3 h-5 w-5" />
                    View Analytics
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
    </div>
  )
}
