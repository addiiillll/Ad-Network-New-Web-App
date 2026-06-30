"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import {
  ArrowUpRight,
  Eye,
  MousePointer,
  Play,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Target,
  Wallet,
} from "lucide-react"

import {
  AdvertiserMetricCard,
  AdvertiserPageHeader,
  AdvertiserStatePanel,
} from "@/components/advertiser/advertiser-page-ui"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader } from "@/components/ui/loader"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Campaign, CampaignStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const statusStyles: Record<string, string> = {
  ACTIVE: "border-brand/30 bg-brand/10 text-brand",
  PAUSED: "border-warning/30 bg-warning/10 text-warning",
  DRAFT: "border-border bg-surface-secondary text-secondary-text",
  PENDING: "border-warning/30 bg-warning/10 text-warning",
  PENDING_APPROVAL: "border-warning/30 bg-warning/10 text-warning",
  COMPLETED: "border-brand/30 bg-brand/10 text-brand",
  CANCELLED: "border-border bg-surface-secondary text-muted-text",
  REJECTED: "border-danger/30 bg-danger/10 text-danger",
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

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
        if (data.totalUpdated > 0) fetchCampaigns()
      }
    } catch (error) {
      console.error("Failed to update expired campaigns:", error)
    }
  }

  const fetchCampaigns = async () => {
    try {
      setIsLoading(true)
      setError("")
      const response = await fetch("/api/advertiser/campaigns")
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to fetch campaigns")
      setCampaigns(data.campaigns || [])
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load campaigns"
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((campaign) => {
      const matchesSearch = searchTerm
        ? campaign.name.toLowerCase().includes(searchTerm.toLowerCase())
        : true
      const matchesStatus = statusFilter === "all" || campaign.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [campaigns, searchTerm, statusFilter])

  const summary = useMemo(() => {
    const spent = campaigns.reduce((sum, campaign) => sum + (campaign.spent || 0), 0)
    const impressions = campaigns.reduce((sum, campaign) => sum + (campaign.impressions || 0), 0)
    const clicks = campaigns.reduce((sum, campaign) => sum + (campaign.clicks || 0), 0)
    const active = campaigns.filter((campaign) => campaign.status === "ACTIVE").length
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0
    return { spent, impressions, clicks, active, ctr }
  }, [campaigns])

  if (isLoading) return <Loader label="Loading campaigns" fullscreen />

  if (error) {
    return (
      <AdvertiserStatePanel
        title="Campaign flow interrupted"
        description={error}
        action={
          <Button onClick={fetchCampaigns} className="h-10 rounded-full px-5 text-sm font-semibold">
            Retry
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-8">
      <AdvertiserPageHeader
        eyebrow="Advertiser · Campaigns"
        title="Campaigns"
        description="Manage budget pacing and delivery health across every campaign."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchCampaigns}
              className="h-9 rounded-full border-border px-4 text-sm font-medium"
            >
              <RefreshCw className="size-4" />
              Refresh
            </Button>
            <Button asChild size="sm" className="h-9 rounded-full px-4 text-sm font-semibold">
              <Link href="/dashboard/advertiser/campaigns/create">
                <Plus className="size-4" />
                New campaign
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdvertiserMetricCard label="Active" value={summary.active} helper="Currently routing" icon={Play} />
        <AdvertiserMetricCard label="Spend routed" value={formatCurrency(summary.spent)} helper="Cleared through placements" icon={Wallet} />
        <AdvertiserMetricCard label="Requests" value={formatNumber(summary.impressions)} helper="Publisher requests reached" icon={Eye} />
        <AdvertiserMetricCard label="Effective CTR" value={`${summary.ctr.toFixed(2)}%`} helper="Click efficiency" icon={Target} />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-text" />
          <Input
            placeholder="Search campaigns"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="h-11 rounded-full border-border bg-surface pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-11 rounded-full border-border bg-surface md:w-52">
            <SlidersHorizontal className="mr-1 size-4 text-muted-text" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="PAUSED">Paused</SelectItem>
            <SelectItem value="DRAFT">Draft</SelectItem>
            <SelectItem value="PENDING_APPROVAL">Pending approval</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <header className="border-b border-border px-6 py-5">
          <h2 className="font-display text-lg font-medium text-primary-text">Demand routes</h2>
          <p className="mt-0.5 text-xs text-muted-text">Budget, reach, and engagement by campaign</p>
        </header>

        {filteredCampaigns.length ? (
          <ul>
            {filteredCampaigns.map((campaign, idx) => (
              <CampaignRow
                key={campaign.id}
                campaign={campaign}
                last={idx === filteredCampaigns.length - 1}
              />
            ))}
          </ul>
        ) : (
          <AdvertiserStatePanel
            title="No campaigns matched"
            description="Create a campaign or clear filters to restore the list."
            action={
              <Button asChild className="h-10 rounded-full px-5 text-sm font-semibold">
                <Link href="/dashboard/advertiser/campaigns/create">
                  <Plus className="size-4" />
                  Create campaign
                </Link>
              </Button>
            }
            embedded
          />
        )}
      </section>
    </div>
  )
}

function CampaignRow({ campaign, last }: { campaign: Campaign; last: boolean }) {
  const spendShare =
    campaign.budget > 0 ? Math.min(100, Math.round(((campaign.spent || 0) / campaign.budget) * 100)) : 0

  return (
    <li
      className={cn(
        "grid grid-cols-1 items-center gap-4 px-6 py-4 transition-colors duration-200 hover:bg-surface-secondary/40 md:grid-cols-[minmax(0,1.4fr)_180px_140px_120px_40px]",
        !last && "border-b border-border"
      )}
    >
      {/* Name + targeting */}
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "size-2 shrink-0 rounded-full",
            campaign.status === "ACTIVE" ? "bg-brand" : campaign.status === "PAUSED" ? "bg-warning" : "bg-muted-text"
          )}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/advertiser/campaigns/${campaign.id}`}
              className="truncate text-sm font-medium text-primary-text hover:text-brand"
            >
              {campaign.name}
            </Link>
            <StatusBadge status={campaign.status} />
          </div>
          <p className="mt-1 truncate text-xs text-muted-text">
            {(campaign.targetRegions || []).slice(0, 3).join(", ") || "Global route"} · {campaign.pricingModel}
          </p>
        </div>
      </div>

      {/* Budget */}
      <div className="hidden md:block">
        <div className="flex items-center justify-between text-[11px] text-muted-text">
          <span>{formatCurrency(campaign.spent || 0)}</span>
          <span className="font-mono">{spendShare}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-brand" style={{ width: `${spendShare}%` }} />
        </div>
        <p className="mt-1.5 text-[11px] text-muted-text">of {formatCurrency(campaign.budget)}</p>
      </div>

      {/* Reach */}
      <div className="hidden md:block">
        <p className="text-sm font-semibold text-primary-text">{formatNumber(campaign.impressions || 0)}</p>
        <p className="mt-1 text-[11px] text-muted-text">requests</p>
      </div>

      {/* Engagement */}
      <div className="hidden md:block">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-primary-text">
          <MousePointer className="size-3.5 text-muted-text" />
          {formatNumber(campaign.clicks || 0)}
        </p>
        <p className="mt-1 text-[11px] text-muted-text">{campaign.ctr || 0}% CTR</p>
      </div>

      {/* Arrow */}
      <Link
        href={`/dashboard/advertiser/campaigns/${campaign.id}`}
        className="hidden size-9 place-items-center justify-self-end rounded-lg text-muted-text transition-colors hover:text-brand md:grid"
        aria-label={`Open ${campaign.name}`}
      >
        <ArrowUpRight className="size-4" />
      </Link>
    </li>
  )
}

function StatusBadge({ status }: { status: CampaignStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
        statusStyles[status] || "border-border bg-surface-secondary text-muted-text"
      )}
    >
      {status.replaceAll("_", " ").toLowerCase()}
    </span>
  )
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value || 0)
}
