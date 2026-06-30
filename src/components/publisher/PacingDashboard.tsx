"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Loader, Spinner } from "@/components/ui/loader"
import { toast } from "sonner"
import {
  TrendingUp,
  Target,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Save,
} from "lucide-react"

import { cn } from "@/lib/utils"

interface PublisherPacingInsights {
  pacingSettings: any
  overallMetrics: any
  adSpaceInsights: any[]
  revenueProjection: any
  optimizationTips: string[]
}

const statusStyles: Record<string, string> = {
  HIGH_PERFORMING: "border-brand/30 bg-brand/10 text-brand",
  EXCELLENT_CTR: "border-brand/30 bg-brand/10 text-brand",
  NEEDS_ATTENTION: "border-danger/30 bg-danger/10 text-danger",
  LOW_FILL_RATE: "border-warning/30 bg-warning/10 text-warning",
}

const inputClass = "h-12 rounded-xl border-border bg-background/40 px-4 backdrop-blur"
const selectClass = "h-12 rounded-xl border-border bg-background/40 backdrop-blur"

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
    monthlyRevenueTarget: "",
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
          const p = data.data.pacingSettings
          setSettings({
            dailyRevenuePacing: p.dailyRevenuePacing || "EVEN",
            adServingStrategy: p.adServingStrategy || "REVENUE_OPTIMIZED",
            minFillRate: p.minFillRate || 0.8,
            maxAdFrequency: p.maxAdFrequency || 3,
            minAdQualityScore: p.minAdQualityScore || 0.7,
            blockLowPerformingAds: p.blockLowPerformingAds ?? true,
            dailyRevenueTarget: p.dailyRevenueTarget?.toString() || "",
            weeklyRevenueTarget: p.weeklyRevenueTarget?.toString() || "",
            monthlyRevenueTarget: p.monthlyRevenueTarget?.toString() || "",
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
        monthlyRevenueTarget: settings.monthlyRevenueTarget ? parseFloat(settings.monthlyRevenueTarget) : null,
      }
      const response = await fetch("/api/publisher/pacing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (response.ok) {
        toast.success("Pacing settings updated")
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
      const response = await fetch("/api/publisher/pacing/optimize", { method: "POST" })
      if (response.ok) {
        toast.success("Optimization started")
        fetchPacingInsights()
      } else {
        toast.error("Failed to start optimization")
      }
    } catch (error) {
      console.error("Error triggering optimization:", error)
      toast.error("Error starting optimization")
    }
  }

  const statusIcon = (status: string) => {
    switch (status) {
      case "HIGH_PERFORMING":
        return <TrendingUp className="size-4" />
      case "EXCELLENT_CTR":
        return <Target className="size-4" />
      case "NEEDS_ATTENTION":
        return <AlertTriangle className="size-4" />
      case "LOW_FILL_RATE":
        return <Eye className="size-4" />
      default:
        return <BarChart3 className="size-4" />
    }
  }

  if (loading) {
    return <Loader label="Loading pacing" />
  }

  const m = insights?.overallMetrics
  const metrics = m
    ? [
        { label: "Revenue", value: `₹${m.revenue.toFixed(2)}` },
        { label: "RPM", value: `₹${m.rpm.toFixed(2)}` },
        { label: "Fill rate", value: `${(m.fillRate * 100).toFixed(0)}%` },
        { label: "CTR", value: `${m.ctr.toFixed(1)}%` },
        { label: "Quality", value: `${(m.qualityScore * 100).toFixed(0)}%` },
      ]
    : []

  const guardrails = [
    { label: "Frequency cap", value: `${settings.maxAdFrequency} / session` },
    { label: "Minimum fill rate", value: `${(settings.minFillRate * 100).toFixed(0)}%` },
    { label: "Minimum quality", value: `${(settings.minAdQualityScore * 100).toFixed(0)}%` },
    { label: "Block low performers", value: settings.blockLowPerformingAds ? "On" : "Off" },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Publisher · Pacing</span>
          <h1 className="mt-2.5 font-display text-3xl font-medium tracking-tight text-primary-text md:text-4xl">
            Revenue pacing
          </h1>
          <p className="mt-1.5 text-sm text-secondary-text">
            Tune ad-serving strategy and revenue targets to optimize yield.
          </p>
        </div>
        <Button onClick={triggerOptimization} className="h-11 rounded-full px-6 text-sm font-semibold">
          <TrendingUp className="size-4" />
          Run optimization
        </Button>
      </div>

      {/* Metrics */}
      {metrics.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {metrics.map((item) => (
            <div key={item.label} className="rounded-2xl border border-border bg-surface p-5">
              <span className="eyebrow">{item.label}</span>
              <p className="mt-3 font-display text-xl font-semibold tracking-tight text-primary-text md:text-2xl">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Tabs defaultValue="adspaces" className="space-y-6">
            <TabsList className="h-auto rounded-full border border-border bg-surface p-1">
              <TabsTrigger value="adspaces" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-brand data-[state=active]:text-[#08140C]">
                Ad spaces
              </TabsTrigger>
              <TabsTrigger value="settings" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-brand data-[state=active]:text-[#08140C]">
                Settings
              </TabsTrigger>
              <TabsTrigger value="tips" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-brand data-[state=active]:text-[#08140C]">
                Tips
              </TabsTrigger>
            </TabsList>

            {/* Ad spaces */}
            <TabsContent value="adspaces" className="space-y-4 outline-none">
              {insights?.adSpaceInsights?.length ? (
                insights.adSpaceInsights.map((adSpace) => (
                  <div key={adSpace.adSpace.id} className="rounded-2xl border border-border bg-surface p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="font-display text-base font-medium text-primary-text">{adSpace.adSpace.name}</h4>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-text">
                          <span className="capitalize">{adSpace.adSpace.format?.toLowerCase?.() ?? adSpace.adSpace.format}</span>
                          <span className="size-1 rounded-full bg-border" />
                          <span>{adSpace.adSpace.position}</span>
                        </div>
                      </div>
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium", statusStyles[adSpace.status] || "border-border bg-surface-secondary text-secondary-text")}>
                        {statusIcon(adSpace.status)}
                        {adSpace.status.replace(/_/g, " ").toLowerCase()}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4 border-y border-border py-5 lg:grid-cols-4">
                      <div>
                        <span className="eyebrow">Revenue</span>
                        <p className="mt-1 text-base font-semibold text-primary-text">₹{adSpace.metrics.revenue.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="eyebrow">RPM</span>
                        <p className="mt-1 text-base font-semibold text-primary-text">₹{adSpace.metrics.rpm.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="eyebrow">Fill rate</span>
                        <p className="mt-1 text-base font-semibold text-primary-text">{(adSpace.metrics.fillRate * 100).toFixed(0)}%</p>
                      </div>
                      <div>
                        <span className="eyebrow">CTR</span>
                        <p className="mt-1 text-base font-semibold text-primary-text">{adSpace.metrics.ctr.toFixed(1)}%</p>
                      </div>
                    </div>

                    {adSpace.recommendations.length > 0 ? (
                      <div className="mt-5">
                        <span className="eyebrow">Recommendations</span>
                        <ul className="mt-3 grid gap-2 md:grid-cols-2">
                          {adSpace.recommendations.map((rec: string, index: number) => (
                            <li key={index} className="flex items-start gap-2 text-sm text-secondary-text">
                              <CheckCircle className="mt-0.5 size-3.5 shrink-0 text-brand" />
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-16 text-center">
                  <span className="eyebrow">No insights yet</span>
                  <p className="mx-auto mt-3 max-w-xs text-sm text-secondary-text">
                    Performance insights appear here once your ad spaces start serving.
                  </p>
                </div>
              )}
            </TabsContent>

            {/* Settings */}
            <TabsContent value="settings" className="outline-none">
              <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-primary-text">Daily pacing</Label>
                    <Select value={settings.dailyRevenuePacing} onValueChange={(v) => setSettings({ ...settings, dailyRevenuePacing: v })}>
                      <SelectTrigger className={selectClass}><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="EVEN">Even (recommended)</SelectItem>
                        <SelectItem value="FRONT_LOADED">Front loaded</SelectItem>
                        <SelectItem value="BACK_LOADED">Back loaded</SelectItem>
                        <SelectItem value="AGGRESSIVE">Aggressive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-primary-text">Serving strategy</Label>
                    <Select value={settings.adServingStrategy} onValueChange={(v) => setSettings({ ...settings, adServingStrategy: v })}>
                      <SelectTrigger className={selectClass}><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="REVENUE_OPTIMIZED">Revenue optimized</SelectItem>
                        <SelectItem value="FILL_RATE_OPTIMIZED">Fill rate optimized</SelectItem>
                        <SelectItem value="BALANCED">Balanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-primary-text">Minimum fill rate</Label>
                    <Input type="number" step="0.01" value={settings.minFillRate} onChange={(e) => setSettings({ ...settings, minFillRate: parseFloat(e.target.value) })} className={inputClass} />
                    <p className="text-xs text-muted-text">Lowest acceptable fill rate (0–1).</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-primary-text">Minimum quality score</Label>
                    <Input type="number" step="0.01" value={settings.minAdQualityScore} onChange={(e) => setSettings({ ...settings, minAdQualityScore: parseFloat(e.target.value) })} className={inputClass} />
                    <p className="text-xs text-muted-text">Filter ads below this quality (0–1).</p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-secondary/40 p-5">
                  <div>
                    <p className="text-sm font-medium text-primary-text">Block low-performing ads</p>
                    <p className="mt-0.5 text-xs text-muted-text">Automatically filter ads dragging down your RPM.</p>
                  </div>
                  <Switch checked={settings.blockLowPerformingAds} onCheckedChange={(c) => setSettings({ ...settings, blockLowPerformingAds: c })} />
                </div>

                <div className="mt-6 flex justify-end gap-2 border-t border-border pt-6">
                  <Button variant="outline" onClick={fetchPacingInsights} className="h-11 rounded-full border-border px-5 text-sm font-medium">
                    Reset
                  </Button>
                  <Button onClick={updatePacingSettings} disabled={updating} className="h-11 rounded-full px-6 text-sm font-semibold">
                    {updating ? <Spinner size="sm" /> : <Save className="size-4" />}
                    Save settings
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Tips */}
            <TabsContent value="tips" className="outline-none">
              <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
                <span className="eyebrow">Optimization tips</span>
                {insights?.optimizationTips?.length ? (
                  <div className="mt-5 space-y-3">
                    {insights.optimizationTips.map((tip, index) => (
                      <div key={index} className="flex items-start gap-3 rounded-xl border border-border bg-surface-secondary/40 p-4">
                        <CheckCircle className="mt-0.5 size-4 shrink-0 text-brand" />
                        <p className="text-sm leading-6 text-secondary-text">{tip}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-secondary-text">
                    No tips right now — we&apos;re still analyzing your traffic patterns.
                  </p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {insights?.revenueProjection ? (
            <section className="rounded-2xl border border-border bg-surface p-6">
              <span className="eyebrow">Revenue projection</span>
              <div className="mt-5 flex items-end justify-between border-b border-border pb-4">
                <span className="text-sm text-secondary-text">Current daily</span>
                <span className="font-display text-xl font-semibold text-primary-text">
                  ₹{insights.revenueProjection.currentDaily.toFixed(2)}
                </span>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-muted-text">
                  <span>Projected (month)</span>
                  <span>Target</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-brand transition-all duration-700"
                    style={{ width: `${Math.min((insights.revenueProjection.projectedMonthly / insights.revenueProjection.targetMonthly) * 100, 100)}%` }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-sm font-semibold text-primary-text">
                  <span>₹{insights.revenueProjection.projectedMonthly.toFixed(0)}</span>
                  <span>₹{insights.revenueProjection.targetMonthly.toFixed(0)}</span>
                </div>
              </div>
              {insights.revenueProjection.growthNeeded > 0 ? (
                <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-brand">
                  <TrendingUp className="size-3.5" />
                  {insights.revenueProjection.growthNeeded.toFixed(1)}% growth needed to hit target
                </p>
              ) : null}
            </section>
          ) : null}

          <section className="rounded-2xl border border-border bg-surface p-6">
            <span className="eyebrow">Current guardrails</span>
            <dl className="mt-5 border-t border-border">
              {guardrails.map((g) => (
                <div key={g.label} className="flex items-center justify-between border-b border-border py-3.5">
                  <dt className="text-sm text-secondary-text">{g.label}</dt>
                  <dd className="text-sm font-semibold text-primary-text">{g.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  )
}
