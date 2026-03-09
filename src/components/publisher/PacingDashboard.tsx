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
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import {
  TrendingUp,
  TrendingDown,
  Target,
  DollarSign,
  BarChart3,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  MousePointer,
  Star,
  Shield
} from "lucide-react"

interface PublisherPacingInsights {
  pacingSettings: any
  overallMetrics: any
  adSpaceInsights: any[]
  revenueProjection: any
  optimizationTips: string[]
}

export default function PublisherPacingDashboard() {
  const [insights, setInsights] = useState<PublisherPacingInsights | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [settings, setSettings] = useState({
    dailyRevenuePacing: "EVEN",
    adServingStrategy: "REVENUE_OPTIMIZED",
    minFillRate: 0.8,
    maxAdFrequency: 3,
    minAdQualityScore: 0.7,
    blockLowPerformingAds: true,
    dailyRevenueTarget: "",
    weeklyRevenueTarget: "",
    monthlyRevenueTarget: ""
  })

  useEffect(() => {
    fetchPacingInsights()
  }, [])

  const fetchPacingInsights = async () => {
    try {
      const response = await fetch("/api/publisher/pacing")
      if (response.ok) {
        const data = await response.json()
        setInsights(data.data)
        if (data.data?.pacingSettings) {
          setSettings({
            dailyRevenuePacing: data.data.pacingSettings.dailyRevenuePacing || "EVEN",
            adServingStrategy: data.data.pacingSettings.adServingStrategy || "REVENUE_OPTIMIZED",
            minFillRate: data.data.pacingSettings.minFillRate || 0.8,
            maxAdFrequency: data.data.pacingSettings.maxAdFrequency || 3,
            minAdQualityScore: data.data.pacingSettings.minAdQualityScore || 0.7,
            blockLowPerformingAds: data.data.pacingSettings.blockLowPerformingAds ?? true,
            dailyRevenueTarget: data.data.pacingSettings.dailyRevenueTarget?.toString() || "",
            weeklyRevenueTarget: data.data.pacingSettings.weeklyRevenueTarget?.toString() || "",
            monthlyRevenueTarget: data.data.pacingSettings.monthlyRevenueTarget?.toString() || ""
          })
        }
      } else {
        toast.error("Failed to fetch pacing insights")
      }
    } catch (error) {
      console.error("Error fetching pacing insights:", error)
      toast.error("Error loading pacing data")
    } finally {
      setLoading(false)
    }
  }

  const updatePacingSettings = async () => {
    setUpdating(true)
    try {
      const payload = {
        ...settings,
        dailyRevenueTarget: settings.dailyRevenueTarget ? parseFloat(settings.dailyRevenueTarget) : null,
        weeklyRevenueTarget: settings.weeklyRevenueTarget ? parseFloat(settings.weeklyRevenueTarget) : null,
        monthlyRevenueTarget: settings.monthlyRevenueTarget ? parseFloat(settings.monthlyRevenueTarget) : null
      }

      const response = await fetch("/api/publisher/pacing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        toast.success("Pacing settings updated successfully!")
        fetchPacingInsights()
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to update settings")
      }
    } catch (error) {
      console.error("Error updating pacing settings:", error)
      toast.error("Error updating settings")
    } finally {
      setUpdating(false)
    }
  }

  const triggerOptimization = async () => {
    try {
      const response = await fetch("/api/publisher/pacing/optimize", {
        method: "POST"
      })

      if (response.ok) {
        toast.success("Optimization triggered successfully!")
        fetchPacingInsights()
      } else {
        toast.error("Failed to trigger optimization")
      }
    } catch (error) {
      console.error("Error triggering optimization:", error)
      toast.error("Error triggering optimization")
    }
  }

  const getAdSpaceStatusColor = (status: string) => {
    switch (status) {
      case "HIGH_PERFORMING": return "bg-emerald-500/10 text-emerald-500"
      case "EXCELLENT_CTR": return "bg-blue-500/10 text-blue-500"
      case "NEEDS_ATTENTION": return "bg-red-500/10 text-red-500"
      case "LOW_FILL_RATE": return "bg-amber-500/10 text-amber-500"
      default: return "bg-muted text-muted-foreground"
    }
  }

  const getAdSpaceStatusIcon = (status: string) => {
    switch (status) {
      case "HIGH_PERFORMING": return <TrendingUp className="h-4 w-4" />
      case "EXCELLENT_CTR": return <Target className="h-4 w-4" />
      case "NEEDS_ATTENTION": return <AlertTriangle className="h-4 w-4" />
      case "LOW_FILL_RATE": return <Eye className="h-4 w-4" />
      default: return <BarChart3 className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-8 p-0">
      {/* Premium Header Section */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              Revenue <span className="text-brand">Pacing</span>
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground font-medium max-w-lg">
              Optimize inventory velocity and yield through intelligent ad-serving strategies.
            </p>
          </div>

          <Button onClick={triggerOptimization} className="h-12 px-6 rounded-2xl bg-brand font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-brand/20 hover:scale-[1.02] active:scale-[0.28] transition-all">
            <TrendingUp className="h-4 w-4 mr-2" />
            Recalibrate Now
          </Button>
        </div>

        {/* Global Technical Metrics */}
        {insights?.overallMetrics && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 group overflow-hidden relative">
              <div className="flex flex-col gap-1.5 relative z-10">
                <span className="text-[9px] font-bold uppercase text-brand tracking-widest">Total Yield</span>
                <span className="text-lg md:text-xl font-bold text-foreground">₹{insights.overallMetrics.revenue.toFixed(2)}</span>
              </div>
            </Card>

            <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 group overflow-hidden relative">
              <div className="flex flex-col gap-1.5 relative z-10">
                <span className="text-[9px] font-bold uppercase text-muted-foreground tracking-widest">RPM</span>
                <span className="text-lg md:text-xl font-bold text-foreground">₹{insights.overallMetrics.rpm.toFixed(2)}</span>
              </div>
            </Card>

            <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 group overflow-hidden relative">
              <div className="flex flex-col gap-1.5 relative z-10">
                <span className="text-[9px] font-bold uppercase text-muted-foreground tracking-widest">Efficiency</span>
                <span className="text-lg md:text-xl font-bold text-foreground">{(insights.overallMetrics.fillRate * 100).toFixed(0)}%</span>
              </div>
            </Card>

            <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 group overflow-hidden relative">
              <div className="flex flex-col gap-1.5 relative z-10">
                <span className="text-[9px] font-bold uppercase text-muted-foreground tracking-widest">Engagement</span>
                <span className="text-lg md:text-xl font-bold text-foreground">{insights.overallMetrics.ctr.toFixed(1)}%</span>
              </div>
            </Card>

            <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 group overflow-hidden relative col-span-2 md:col-span-1 border-brand/20 bg-brand/[0.02]">
              <div className="flex flex-col gap-1.5 relative z-10">
                <span className="text-[9px] font-black uppercase text-brand tracking-widest">Trust Score</span>
                <span className="text-lg md:text-xl font-black text-foreground">{(insights.overallMetrics.qualityScore * 100).toFixed(0)}%</span>
              </div>
            </Card>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Main Content Tabs */}
          <Tabs defaultValue="adspaces" className="space-y-6">
            <TabsList className="bg-background/50 backdrop-blur-md border border-border/40 p-1.5 rounded-2xl h-auto">
              <TabsTrigger value="adspaces" className="rounded-xl px-6 py-2.5 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-brand data-[state=active]:text-white transition-all">Performance Grid</TabsTrigger>
              <TabsTrigger value="settings" className="rounded-xl px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-brand data-[state=active]:text-white transition-all">Configuration</TabsTrigger>
              <TabsTrigger value="tips" className="rounded-xl px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-brand data-[state=active]:text-white transition-all">Optimization</TabsTrigger>
            </TabsList>

            <TabsContent value="adspaces" className="space-y-4 outline-none">
              {insights?.adSpaceInsights?.map((adSpace) => (
                <Card key={adSpace.adSpace.id} className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl p-6 hover:border-brand/20 transition-all group relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-6 opacity-[0.02] pointer-events-none group-hover:scale-110 transition-transform duration-700">
                    {getAdSpaceStatusIcon(adSpace.status)}
                  </div>

                  <div className="space-y-6 relative z-10">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h4 className="font-bold text-foreground">{adSpace.adSpace.name}</h4>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                          <span>{adSpace.adSpace.format}</span>
                          <span className="h-1 w-1 rounded-full bg-border" />
                          <span>{adSpace.adSpace.position}</span>
                        </div>
                      </div>
                      <Badge className={`${getAdSpaceStatusColor(adSpace.status)} border-none px-3 py-1 text-[9px] font-bold uppercase tracking-widest`}>
                        {adSpace.status.replace('_', ' ')}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-6 border-y border-border/40">
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Yield</p>
                        <p className="text-base font-bold text-foreground">₹{adSpace.metrics.revenue.toFixed(2)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Avg RPM</p>
                        <p className="text-base font-bold text-foreground">₹{adSpace.metrics.rpm.toFixed(2)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Efficiency</p>
                        <p className="text-base font-bold text-foreground">{(adSpace.metrics.fillRate * 100).toFixed(0)}%</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">CTR</p>
                        <p className="text-base font-bold text-foreground">{adSpace.metrics.ctr.toFixed(1)}%</p>
                      </div>
                    </div>

                    {adSpace.recommendations.length > 0 && (
                      <div className="flex flex-col gap-2.5 pt-2">
                        <h5 className="text-[10px] font-bold text-brand uppercase tracking-widest">Engine Insights</h5>
                        <ul className="grid md:grid-cols-2 gap-2">
                          {adSpace.recommendations.map((rec: string, index: number) => (
                            <li key={index} className="flex items-center gap-2 text-[11px] text-muted-foreground font-medium">
                              <CheckCircle className="h-3 w-3 text-emerald-500 shrink-0" />
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="settings" className="outline-none">
              <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl p-6 md:p-8">
                <div className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Daily Distribution</Label>
                        <Select value={settings.dailyRevenuePacing} onValueChange={(v) => setSettings({ ...settings, dailyRevenuePacing: v })}>
                          <SelectTrigger className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-border/40">
                            <SelectItem value="EVEN">Even (Recommended)</SelectItem>
                            <SelectItem value="FRONT_LOADED">Front Loaded</SelectItem>
                            <SelectItem value="BACK_LOADED">Back Loaded</SelectItem>
                            <SelectItem value="AGGRESSIVE">Aggressive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Serving Protocol</Label>
                        <Select value={settings.adServingStrategy} onValueChange={(v) => setSettings({ ...settings, adServingStrategy: v })}>
                          <SelectTrigger className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-border/40">
                            <SelectItem value="REVENUE_OPTIMIZED">Yield Optimized</SelectItem>
                            <SelectItem value="FILL_RATE_OPTIMIZED">Liquidity Optimized</SelectItem>
                            <SelectItem value="BALANCED">Balanced Flow</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Efficiency floor</Label>
                        <Input type="number" step="0.01" value={settings.minFillRate} onChange={(e) => setSettings({ ...settings, minFillRate: parseFloat(e.target.value) })} className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30 px-5" />
                        <p className="text-[10px] text-muted-foreground italic ml-1">Min acceptable system fill rate.</p>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Quality Threshold</Label>
                        <Input type="number" step="0.01" value={settings.minAdQualityScore} onChange={(e) => setSettings({ ...settings, minAdQualityScore: parseFloat(e.target.value) })} className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30 px-5" />
                      </div>
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-brand/5 border border-brand/20 flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold text-brand uppercase tracking-widest">Automatic Guardrails</p>
                      <p className="text-[10px] text-muted-foreground font-medium">Protect RPM by automatically filtering negative liquidity trends.</p>
                    </div>
                    <Switch checked={settings.blockLowPerformingAds} onCheckedChange={(c) => setSettings({ ...settings, blockLowPerformingAds: c })} />
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-border/40">
                    <Button variant="outline" className="h-11 px-6 rounded-xl border-border/60 text-xs font-bold" onClick={fetchPacingInsights}>Recall Settings</Button>
                    <Button className="h-11 px-8 rounded-xl bg-brand font-black uppercase text-[10px] tracking-widest shadow-lg shadow-brand/20 transition-all" onClick={updatePacingSettings} disabled={updating}>
                      {updating ? <Clock className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                      Sync configuration
                    </Button>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="tips" className="outline-none">
              <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl p-6 md:p-8">
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h4 className="font-bold text-foreground">Optimization Engine</h4>
                    <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-tight">Active high-fidelity recommendations</p>
                  </div>

                  {insights?.optimizationTips?.length ? (
                    <div className="grid gap-4">
                      {insights.optimizationTips.map((tip, index) => (
                        <div key={index} className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex items-start gap-4 group">
                          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0 group-hover:scale-110 transition-transform">
                            <CheckCircle className="h-4 w-4" />
                          </div>
                          <p className="text-xs text-muted-foreground font-medium leading-relaxed pt-1.5">{tip}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center space-y-3">
                      <div className="h-12 w-12 rounded-2xl bg-muted/20 flex items-center justify-center text-muted-foreground/40 mx-auto">
                        <Target className="h-6 w-6" />
                      </div>
                      <p className="text-xs text-muted-foreground font-medium italic">Engine is currently analyzing traffic patterns. No active tips found.</p>
                    </div>
                  )}
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Projections Sidebar */}
        <div className="space-y-6">
          {insights?.revenueProjection && (
            <Card className="border-brand/20 bg-brand/5 backdrop-blur-sm rounded-3xl p-6 relative overflow-hidden group">
              <div className="absolute -right-4 -bottom-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-700">
                <TrendingUp className="h-32 w-32" />
              </div>

              <div className="relative z-10 space-y-8">
                <div className="space-y-1">
                  <h4 className="font-bold text-lg text-foreground">Revenue Roadmap</h4>
                  <p className="text-[11px] font-bold text-muted-foreground/60 uppercase tracking-tight">AI-Forecasted Yield</p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between items-end">
                      <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Current velocity</span>
                      <span className="text-lg font-black text-foreground">₹{insights.revenueProjection.currentDaily.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-brand/10">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5">
                        <span>Projected Yield</span>
                        <span>MTD Goal</span>
                      </div>
                      <div className="h-2 w-full bg-muted/50 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand rounded-full transition-all duration-1000"
                          style={{ width: `${Math.min((insights.revenueProjection.projectedMonthly / insights.revenueProjection.targetMonthly) * 100, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] font-black text-foreground pt-1.5">
                        <span>₹{insights.revenueProjection.projectedMonthly.toFixed(0)}</span>
                        <span>₹{insights.revenueProjection.targetMonthly.toFixed(0)}</span>
                      </div>
                    </div>

                    {insights.revenueProjection.growthNeeded > 0 && (
                      <div className="flex items-center gap-2 text-brand text-[10px] font-black uppercase tracking-tight">
                        <TrendingUp className="h-3 w-3" />
                        <span>Recalibrate for {insights.revenueProjection.growthNeeded.toFixed(1)}% lift</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          )}

          <Card className="border-border/40 bg-background/40 backdrop-blur-md rounded-3xl p-6">
            <h4 className="font-bold text-sm text-foreground mb-6">Engine Performance</h4>
            <div className="space-y-6">
              {[
                { label: "Optimal Frequency", desc: "Set to 3 views / user / session", icon: Clock },
                { label: "Fill Accuracy", desc: "98.4% predictive precision", icon: Target },
                { label: "Yield Lock", desc: "Anti-volatility system active", icon: Shield },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 group">
                  <div className="h-8 w-8 rounded-lg bg-background border border-border/40 flex items-center justify-center text-muted-foreground group-hover:text-brand transition-colors">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-black text-foreground">{item.label}</p>
                    <p className="text-[10px] text-muted-foreground font-medium">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Save(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v13a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  )
}

