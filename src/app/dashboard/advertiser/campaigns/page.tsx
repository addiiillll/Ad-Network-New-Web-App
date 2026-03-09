"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  MousePointer,
  DollarSign,
  Play,
  Pause,
  Copy,
  MoreHorizontal,
  TrendingUp,
  Calendar,
  ArrowUpRight,
  ListFilter,
  Target
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { CampaignStatus, PricingModel, Campaign } from "@/lib/types"

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [filteredCampaigns, setFilteredCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  useEffect(() => {
    fetchCampaigns()
    updateExpiredCampaigns()
  }, [])

  const updateExpiredCampaigns = async () => {
    try {
      const response = await fetch("/api/admin/campaigns/update-expired", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.totalUpdated > 0) {
          fetchCampaigns()
        }
      }
    } catch (error) {
      console.error("Failed to update expired campaigns:", error)
    }
  }

  useEffect(() => {
    filterCampaigns()
  }, [campaigns, searchTerm, statusFilter])

  const fetchCampaigns = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/advertiser/campaigns")
      if (!response.ok) throw new Error("Failed to fetch campaigns")
      const data = await response.json()
      setCampaigns(data.campaigns || [])
    } catch (error) {
      console.error("Failed to fetch campaigns:", error)
      toast.error("Failed to load campaigns")
    } finally {
      setIsLoading(false)
    }
  }

  const filterCampaigns = () => {
    let filtered = campaigns
    if (searchTerm) {
      filtered = filtered.filter(campaign =>
        campaign.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    if (statusFilter !== "all") {
      filtered = filtered.filter(campaign => campaign.status === statusFilter)
    }
    setFilteredCampaigns(filtered)
  }

  const toggleCampaignStatus = async (id: string, currentStatus: CampaignStatus) => {
    try {
      const newStatus = currentStatus === "ACTIVE" ? "PAUSED" : "ACTIVE"
      const response = await fetch(`/api/advertiser/campaigns/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to update status")
      }

      const data = await response.json()
      setCampaigns(campaigns.map(campaign =>
        campaign.id === id ? { ...campaign, status: data.status || newStatus } : campaign
      ))
      toast.success(`Campaign ${newStatus.toLowerCase()} successfully!`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update campaign")
    }
  }

  const duplicateCampaign = async (campaign: Campaign) => {
    const duplicated: Campaign = {
      ...campaign,
      id: Date.now().toString(),
      name: `${campaign.name} (Copy)`,
      status: "DRAFT",
      spent: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      createdAt: new Date(),
    }
    setCampaigns([duplicated, ...campaigns])
    toast.success("Campaign duplicated successfully!")
  }

  const formatCurrency = (amount: number | null | undefined) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount || 0)
  }

  const formatNumber = (num: number | null | undefined) => {
    return new Intl.NumberFormat("en-US").format(num || 0)
  }

  const getStatusBadge = (status: CampaignStatus) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-emerald-500/10 text-emerald-500 border-none hover:bg-emerald-500/20"><Play className="w-3 h-3 mr-1" />Active</Badge>
      case "PAUSED":
        return <Badge className="bg-amber-500/10 text-amber-500 border-none hover:bg-amber-500/20"><Pause className="w-3 h-3 mr-1" />Paused</Badge>
      case "DRAFT":
        return <Badge variant="secondary" className="bg-muted text-muted-foreground border-none">Draft</Badge>
      case "COMPLETED":
        return <Badge className="bg-blue-500/10 text-blue-500 border-none hover:bg-blue-500/20">Completed</Badge>
      case "CANCELLED":
        return <Badge className="bg-rose-500/10 text-rose-500 border-none hover:bg-rose-500/20">Cancelled</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getPricingModelBadge = (model: PricingModel) => {
    const variants = {
      CPC: "bg-blue-500/10 text-blue-500",
      CPM: "bg-indigo-500/10 text-indigo-500",
      CPA: "bg-emerald-500/10 text-emerald-500",
    }
    return <Badge className={`${variants[model]} border-none font-bold text-[10px] tracking-widest`}>{model}</Badge>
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
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Marketing Assets</h1>
              <div className="h-5 w-px bg-border/60 hidden sm:block" />
              <p className="text-xs font-bold text-brand uppercase tracking-[0.2em] hidden sm:block">Management</p>
            </div>
            <p className="text-muted-foreground text-xs md:text-sm font-medium">
              Overseeing {campaigns.length} total campaigns with precision controls.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/dashboard/advertiser/campaigns/create">
              <Button size="lg" className="h-11 px-6 rounded-2xl bg-brand font-bold uppercase text-xs tracking-widest shadow-xl shadow-brand/20 hover:scale-[1.02] transition-all border-none">
                <Plus className="mr-2 h-4 w-4" />
                Create Campaign
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* ── Control Center (Filters) ───────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="border-border/40 bg-card/40 backdrop-blur-md rounded-3xl p-4 md:p-6 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full md:w-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
              <Input
                placeholder="Locate campaign asset..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 h-12 bg-background/50 border-border/40 rounded-2xl text-sm focus:ring-0 focus:border-brand/40 placeholder:text-muted-foreground/40 transition-all font-medium"
              />
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[180px] h-12 bg-background/50 border-border/40 rounded-2xl text-xs font-bold uppercase tracking-widest hover:border-brand/30 transition-all">
                  <div className="flex items-center gap-2">
                    <ListFilter className="h-3.5 w-3.5 text-brand" />
                    <SelectValue placeholder="Status" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl">
                  <SelectItem value="all" className="text-xs font-bold uppercase tracking-widest">All Events</SelectItem>
                  <SelectItem value="ACTIVE" className="text-xs font-bold uppercase tracking-widest">Active</SelectItem>
                  <SelectItem value="PAUSED" className="text-xs font-bold uppercase tracking-widest">Paused</SelectItem>
                  <SelectItem value="DRAFT" className="text-xs font-bold uppercase tracking-widest">Draft</SelectItem>
                  <SelectItem value="COMPLETED" className="text-xs font-bold uppercase tracking-widest">Completed</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl bg-background/50 border-border/40 hover:bg-brand/5 hover:text-brand transition-all flex-shrink-0 border-none">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ── Inventory Grid (Table) ─────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="border-border/40 bg-card/30 backdrop-blur-sm rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border/20 bg-muted/20 hover:bg-muted/20">
                  <TableHead className="py-5 px-6 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 w-[300px]">Asset Directive</TableHead>
                  <TableHead className="py-5 px-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 text-center">Protocol</TableHead>
                  <TableHead className="py-5 px-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Financials</TableHead>
                  <TableHead className="py-5 px-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 text-center">Market Reach</TableHead>
                  <TableHead className="py-5 px-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 text-center">Engagement</TableHead>
                  <TableHead className="py-5 px-6 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCampaigns.length > 0 ? (
                  filteredCampaigns.map((campaign, idx) => (
                    <TableRow key={campaign.id} className={`group border-b border-border/10 hover:bg-muted/30 transition-colors ${idx === filteredCampaigns.length - 1 ? "border-0" : ""}`}>
                      <TableCell className="py-5 px-6">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-xl bg-background border border-border/40 flex items-center justify-center text-brand/40 group-hover:border-brand/30 group-hover:text-brand transition-all shadow-sm">
                            <TrendingUp className="h-4 w-4" />
                          </div>
                          <div className="space-y-1">
                            <div className="font-bold text-sm text-foreground">{campaign.name}</div>
                            <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                              Region: {campaign.targetRegions.join(", ")}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-5 px-4 text-center">
                        <div className="flex flex-col items-center gap-2">
                          {getStatusBadge(campaign.status)}
                          {getPricingModelBadge(campaign.pricingModel)}
                        </div>
                      </TableCell>
                      <TableCell className="py-5 px-4">
                        <div className="space-y-1.5">
                          <div className="text-sm font-bold text-foreground leading-none">{formatCurrency(campaign.budget)}</div>
                          <div className="flex items-center gap-2">
                            <div className="h-1 flex-1 bg-muted/40 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-brand"
                                style={{ width: `${Math.min(100, (campaign.spent || 0) / campaign.budget * 100)}%` }}
                              />
                            </div>
                            <span className="text-[9px] font-bold text-muted-foreground">
                              {((campaign.spent || 0) / (campaign.budget || 1) * 100).toFixed(0)}%
                            </span>
                          </div>
                          <div className="text-[9px] font-medium text-muted-foreground uppercase">Spent: {formatCurrency(campaign.spent)}</div>
                        </div>
                      </TableCell>
                      <TableCell className="py-5 px-4 text-center">
                        <div className="space-y-1">
                          <div className="text-sm font-bold text-foreground">{formatNumber(campaign.impressions)}</div>
                          <div className="text-[10px] font-medium text-muted-foreground uppercase">Impressions</div>
                        </div>
                      </TableCell>
                      <TableCell className="py-5 px-4 text-center">
                        <div className="space-y-1">
                          <div className="text-sm font-bold text-foreground">{formatNumber(campaign.clicks)}</div>
                          <div className="text-[10px] font-medium text-emerald-500 uppercase flex items-center justify-center gap-1">
                            <ArrowUpRight className="h-2.5 w-2.5" />
                            {((campaign.clicks || 0) / (campaign.impressions || 1) * 100).toFixed(2)}% CTR
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link href={`/dashboard/advertiser/campaigns/${campaign.id}`}>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-brand/10 hover:text-brand transition-all border-none">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Link href={`/dashboard/advertiser/campaigns/${campaign.id}/edit`}>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-brand/10 hover:text-brand transition-all border-none">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-xl hover:bg-rose-500/10 hover:text-rose-500 transition-all border-none"
                            onClick={() => duplicateCampaign(campaign)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="py-20 text-center">
                      <div className="flex flex-col items-center justify-center space-y-4">
                        <div className="h-12 w-12 rounded-2xl bg-muted/20 flex items-center justify-center text-muted-foreground/30">
                          <TrendingUp className="h-6 w-6" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-foreground text-sm uppercase tracking-widest">No matched assets</p>
                          <p className="text-[11px] text-muted-foreground font-medium">Refine your filters or create a new marketing directive.</p>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </motion.div>

      {/* ── Aggregate Performance ─────────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-4">
        {[
          { label: "Asset Volume", value: campaigns.length, sub: `${campaigns.filter(c => c.status === "ACTIVE").length} Operational`, icon: ListFilter },
          { label: "Direct Investment", value: formatCurrency(campaigns.reduce((sum, c) => sum + (c.spent || 0), 0)), sub: "Across all nodes", icon: DollarSign },
          { label: "Visibility", value: formatNumber(campaigns.reduce((sum, c) => sum + (c.impressions || 0), 0)), sub: "Cumulative reach", icon: Eye },
          { label: "Engagement", value: campaigns.reduce((sum, c) => sum + (c.conversions || 0), 0), sub: "Total conversions", icon: Target },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + (i * 0.05) }}
          >
            <Card className="border-border/40 bg-card/40 backdrop-blur-md rounded-2xl p-5 hover:border-brand/30 transition-all border-none shadow-sm">
              <div className="flex items-center justify-between mb-3 border-none">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{stat.label}</p>
                <stat.icon className="h-3.5 w-3.5 text-brand/60" />
              </div>
              <div className="space-y-1 border-none">
                <h3 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">{stat.value}</h3>
                <p className="text-[10px] font-medium text-muted-foreground uppercase">{stat.sub}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
