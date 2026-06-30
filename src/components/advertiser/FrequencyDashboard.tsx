"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader, Spinner } from "@/components/ui/loader"
import { toast } from "sonner"
import { 
  Eye, 
  Users, 
  BarChart3, 
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  Smartphone,
  Monitor,
  Tablet
} from "lucide-react"

interface FrequencyAnalytics {
  campaigns: Array<{
    campaign: {
      id: string
      name: string
      frequencyCap: number
      frequencyPeriod: string
      status: string
    }
    analytics: {
      totalUsers: number
      averageFrequency: number
      frequencyDistribution: Array<{ frequency: number; users: number }>
      cappedUsers: number
      topFrequencyUsers: Array<{ fingerprint: string; impressions: number }>
    }
  }>
  summary: {
    totalCampaigns: number
    activeCampaigns: number
    totalUsers: number
    averageFrequency: number
  }
}

export default function FrequencyDashboard() {
  const [analytics, setAnalytics] = useState<FrequencyAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [selectedCampaign, setSelectedCampaign] = useState<string>("")
  const [frequencySettings, setFrequencySettings] = useState({
    frequencyCap: 5,
    frequencyPeriod: "DAILY"
  })

  useEffect(() => {
    fetchFrequencyAnalytics()
  }, [])

  const fetchFrequencyAnalytics = async () => {
    try {
      const response = await fetch("/api/advertiser/frequency")
      if (response.ok) {
        const data = await response.json()
        setAnalytics(data.data)
        
        // Set default selected campaign
        if (data.data.campaigns.length > 0 && !selectedCampaign) {
          const firstCampaign = data.data.campaigns[0].campaign
          setSelectedCampaign(firstCampaign.id)
          setFrequencySettings({
            frequencyCap: firstCampaign.frequencyCap,
            frequencyPeriod: firstCampaign.frequencyPeriod
          })
        }
      } else {
        toast.error("Failed to fetch frequency analytics")
      }
    } catch (error) {
      console.error("Error fetching frequency analytics:", error)
      toast.error("Error loading frequency data")
    } finally {
      setLoading(false)
    }
  }

  const updateFrequencySettings = async () => {
    if (!selectedCampaign) {
      toast.error("Please select a campaign")
      return
    }

    setUpdating(true)
    try {
      const response = await fetch("/api/advertiser/frequency", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId: selectedCampaign,
          ...frequencySettings
        })
      })

      if (response.ok) {
        toast.success("Frequency settings updated successfully!")
        fetchFrequencyAnalytics()
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to update settings")
      }
    } catch (error) {
      console.error("Error updating frequency settings:", error)
      toast.error("Error updating settings")
    } finally {
      setUpdating(false)
    }
  }

  const getFrequencyColor = (frequency: number, cap: number) => {
    const ratio = frequency / cap
    if (ratio >= 1) return "text-danger"
    if (ratio >= 0.8) return "text-warning"
    return "text-brand"
  }

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case "mobile": return <Smartphone className="h-4 w-4" />
      case "tablet": return <Tablet className="h-4 w-4" />
      default: return <Monitor className="h-4 w-4" />
    }
  }

  if (loading) {
    return <Loader label="Loading frequency" fullscreen />
  }

  const selectedCampaignData = analytics?.campaigns.find(c => c.campaign.id === selectedCampaign)

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Advertiser · Frequency</span>
          <h1 className="mt-2.5 font-display text-3xl font-medium tracking-tight text-primary-text md:text-4xl">
            Frequency
          </h1>
          <p className="mt-1.5 text-sm text-secondary-text">
            Control how often your ads are shown to the same users.
          </p>
        </div>
        <Button onClick={fetchFrequencyAnalytics} variant="outline" className="h-10 rounded-full border-border px-5 text-sm font-medium">
          <BarChart3 className="size-4" />
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      {analytics?.summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <Card className="rounded-2xl border-border bg-surface shadow-none transition-colors hover:border-brand/40">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-primary-text">Total Campaigns</CardTitle>
              <BarChart3 className="h-6 w-6 text-muted-text" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-medium text-primary-text mb-2">{analytics.summary.totalCampaigns}</div>
              <p className="text-muted-text">
                {analytics.summary.activeCampaigns} active
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border bg-surface shadow-none transition-colors hover:border-brand/40">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-primary-text">Total Users</CardTitle>
              <Users className="h-6 w-6 text-muted-text" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-medium text-primary-text mb-2">{analytics.summary.totalUsers.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border bg-surface shadow-none transition-colors hover:border-brand/40">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-primary-text">Avg Frequency</CardTitle>
              <Eye className="h-6 w-6 text-muted-text" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-medium text-primary-text mb-2">{analytics.summary.averageFrequency.toFixed(1)}</div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border bg-surface shadow-none transition-colors hover:border-brand/40">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-medium text-primary-text">Frequency Health</CardTitle>
              <CheckCircle className="h-6 w-6 text-muted-text" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-medium text-primary-text mb-2">
                {analytics.summary.averageFrequency <= 5 ? "Good" : "High"}
              </div>
              <p className="text-muted-text">
                {analytics.summary.averageFrequency <= 3 ? "Optimal range" : 
                 analytics.summary.averageFrequency <= 5 ? "Acceptable" : "Consider reducing"}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList>
          <TabsTrigger value="overview">Campaign Overview</TabsTrigger>
          <TabsTrigger value="settings">Frequency Settings</TabsTrigger>
          <TabsTrigger value="analytics">Detailed Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          {analytics?.campaigns.map(({ campaign, analytics: campAnalytics }) => (
            <Card key={campaign.id} className="rounded-2xl border-border bg-surface shadow-none">
              <CardHeader className="pb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl font-display font-medium text-primary-text">{campaign.name}</CardTitle>
                    <CardDescription className="text-lg text-muted-text leading-relaxed">
                      Frequency Cap: {campaign.frequencyCap} per {campaign.frequencyPeriod.toLowerCase()}
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={campaign.status === "ACTIVE" ? "default" : "secondary"}>
                      {campaign.status}
                    </Badge>
                    {campAnalytics.cappedUsers > 0 && (
                      <Badge variant="destructive">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        {campAnalytics.cappedUsers} Capped
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label className="text-sm text-muted-text">Total Users</Label>
                    <div className="text-xl font-semibold">{campAnalytics.totalUsers.toLocaleString()}</div>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-text">Avg Frequency</Label>
                    <div className={`text-xl font-semibold ${getFrequencyColor(campAnalytics.averageFrequency, campaign.frequencyCap)}`}>
                      {campAnalytics.averageFrequency.toFixed(1)}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-text">Capped Users</Label>
                    <div className="text-xl font-semibold">
                      {campAnalytics.cappedUsers}
                      {campAnalytics.totalUsers > 0 && (
                        <span className="text-sm text-muted-text ml-1">
                          ({((campAnalytics.cappedUsers / campAnalytics.totalUsers) * 100).toFixed(1)}%)
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-text">Frequency Health</Label>
                    <div className="flex items-center space-x-1">
                      {campAnalytics.averageFrequency <= 3 ? (
                        <CheckCircle className="h-4 w-4 text-brand" />
                      ) : campAnalytics.averageFrequency <= 5 ? (
                        <Clock className="h-4 w-4 text-warning" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-danger" />
                      )}
                      <span className="text-sm">
                        {campAnalytics.averageFrequency <= 3 ? "Optimal" : 
                         campAnalytics.averageFrequency <= 5 ? "Good" : "High"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Frequency Distribution */}
                {campAnalytics.frequencyDistribution.length > 0 && (
                  <div className="mt-4">
                    <Label className="text-sm text-muted-text mb-2 block">Frequency Distribution</Label>
                    <div className="space-y-2">
                      {campAnalytics.frequencyDistribution.slice(0, 5).map(({ frequency, users }) => (
                        <div key={frequency} className="flex items-center space-x-2">
                          <span className="text-sm w-16">{frequency} views:</span>
                          <Progress 
                            value={(users / campAnalytics.totalUsers) * 100} 
                            className="flex-1"
                          />
                          <span className="text-sm text-muted-text w-16">
                            {users} users
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="settings" className="space-y-8">
          <Card className="rounded-2xl border-border bg-surface shadow-none">
            <CardHeader className="pb-8">
              <CardTitle className="flex items-center text-2xl font-display font-medium text-primary-text">
                <Settings className="h-7 w-7 mr-3" />
                Frequency Configuration
              </CardTitle>
              <CardDescription className="text-lg text-muted-text leading-relaxed">
                Set frequency caps to control how often users see your ads
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="campaignSelect">Select Campaign</Label>
                <Select 
                  value={selectedCampaign} 
                  onValueChange={(value) => {
                    setSelectedCampaign(value)
                    const campaign = analytics?.campaigns.find(c => c.campaign.id === value)?.campaign
                    if (campaign) {
                      setFrequencySettings({
                        frequencyCap: campaign.frequencyCap,
                        frequencyPeriod: campaign.frequencyPeriod
                      })
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a campaign" />
                  </SelectTrigger>
                  <SelectContent>
                    {analytics?.campaigns.map(({ campaign }) => (
                      <SelectItem key={campaign.id} value={campaign.id}>
                        {campaign.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="frequencyCap">Frequency Cap</Label>
                  <Input
                    id="frequencyCap"
                    type="number"
                    min="1"
                    max="50"
                    value={frequencySettings.frequencyCap}
                    onChange={(e) => setFrequencySettings({
                      ...frequencySettings, 
                      frequencyCap: parseInt(e.target.value) || 1
                    })}
                  />
                  <p className="text-xs text-muted-text mt-1">
                    Maximum impressions per user (1-50)
                  </p>
                </div>

                <div>
                  <Label htmlFor="frequencyPeriod">Frequency Period</Label>
                  <Select 
                    value={frequencySettings.frequencyPeriod} 
                    onValueChange={(value) => setFrequencySettings({
                      ...frequencySettings, 
                      frequencyPeriod: value
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DAILY">Daily</SelectItem>
                      <SelectItem value="WEEKLY">Weekly</SelectItem>
                      <SelectItem value="CAMPAIGN">Campaign Duration</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-text mt-1">
                    Time period for frequency cap
                  </p>
                </div>
              </div>

              {/* Frequency Recommendations */}
              <div className="rounded-xl border border-brand/20 bg-brand/[0.06] p-4">
                <h4 className="mb-2 text-sm font-medium text-primary-text">Frequency recommendations</h4>
                <ul className="text-sm text-muted-text space-y-1">
                  <li>• <strong>Brand Awareness:</strong> 3-5 impressions per day</li>
                  <li>• <strong>Performance Campaigns:</strong> 2-3 impressions per day</li>
                  <li>• <strong>Retargeting:</strong> 5-8 impressions per week</li>
                  <li>• <strong>High-Value Products:</strong> 1-2 impressions per day</li>
                </ul>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={fetchFrequencyAnalytics} className="h-10 rounded-full border-border px-5 text-sm font-medium">
                  Reset
                </Button>
                <Button onClick={updateFrequencySettings} disabled={updating || !selectedCampaign} className="h-10 rounded-full px-6 text-sm font-semibold">
                  {updating ? <Spinner size="sm" /> : null}
                  {updating ? "Saving" : "Save settings"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-8">
          {selectedCampaignData && (
            <Card className="rounded-2xl border-border bg-surface shadow-none">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl font-display font-medium text-primary-text">Detailed Analytics: {selectedCampaignData.campaign.name}</CardTitle>
                <CardDescription className="text-lg text-muted-text leading-relaxed">
                  In-depth frequency analysis and user behavior
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Top Frequency Users */}
                {selectedCampaignData.analytics.topFrequencyUsers.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-3">Top Frequency Users</h4>
                    <div className="space-y-2">
                      {selectedCampaignData.analytics.topFrequencyUsers.map((user, index) => (
                        <div key={user.fingerprint} className="flex items-center justify-between rounded-xl border border-border bg-surface-secondary/40 p-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-mono">{user.fingerprint}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm">{user.impressions} impressions</span>
                            <Badge 
                              variant={user.impressions >= selectedCampaignData.campaign.frequencyCap ? "destructive" : "default"}
                            >
                              {user.impressions >= selectedCampaignData.campaign.frequencyCap ? "Capped" : "Active"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
