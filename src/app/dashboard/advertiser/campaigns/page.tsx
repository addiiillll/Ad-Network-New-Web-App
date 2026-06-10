"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  IconArrowUpRight,
  IconChartBar,
  IconCopy,
  IconEye,
  IconFilter,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTargetArrow,
  IconWallet,
} from "@tabler/icons-react"

import {
  AdvertiserFilterCard,
  AdvertiserMetricCard,
  AdvertiserPageHeader,
  AdvertiserStatePanel,
  pageTransition,
} from "@/components/advertiser/advertiser-page-ui"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Campaign, CampaignStatus, PricingModel } from "@/lib/types"
import { cn } from "@/lib/utils"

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

  const duplicateCampaign = (campaign: Campaign) => {
    const duplicated: Campaign = {
      ...campaign,
      id: `local-${Date.now()}`,
      name: `${campaign.name} (Copy)`,
      status: "DRAFT",
      spent: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      createdAt: new Date(),
    }

    setCampaigns([duplicated, ...campaigns])
    toast.success("Campaign duplicated locally")
  }

  if (isLoading) return <CampaignsSkeleton />

  if (error) {
    return (
      <AdvertiserStatePanel
        title="Campaign flow interrupted"
        description={error}
        action={<Button onClick={fetchCampaigns}>Retry</Button>}
      />
    )
  }

  return (
    <div className="space-y-6">
      <AdvertiserPageHeader
        eyebrow="Advertiser Campaigns"
        title="Campaigns"
        description="Manage demand routes, budget pacing, and delivery health across every active campaign."
        actions={
          <>
            <Button variant="outline" className="h-11 rounded-md border-border" onClick={fetchCampaigns}>
              <IconRefresh className="size-4" stroke={1.75} />
              Refresh
            </Button>
            <Button asChild className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover">
              <Link href="/dashboard/advertiser/campaigns/create">
                <IconPlus className="size-4" stroke={1.75} />
                New campaign
              </Link>
            </Button>
          </>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdvertiserMetricCard label="Active Demand" value={summary.active} helper="Campaigns currently routing" icon={IconPlayerPlay} />
        <AdvertiserMetricCard label="Spend Routed" value={formatCurrency(summary.spent)} helper="Cleared through placements" icon={IconWallet} delay={0.04} />
        <AdvertiserMetricCard label="Requests Reached" value={formatNumber(summary.impressions)} helper="Publisher requests reached" icon={IconEye} delay={0.08} />
        <AdvertiserMetricCard label="Effective CTR" value={`${summary.ctr.toFixed(2)}%`} helper="Click efficiency across demand" icon={IconTargetArrow} delay={0.12} />
      </section>

      <AdvertiserFilterCard>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" stroke={1.75} />
            <Input
              placeholder="Search campaigns"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="h-11 rounded-md border-border bg-surface-secondary pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary md:w-52">
              <IconFilter className="mr-2 size-4 text-brand" stroke={1.75} />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="PAUSED">Paused</SelectItem>
              <SelectItem value="DRAFT">Draft</SelectItem>
              <SelectItem value="PENDING_APPROVAL">Pending approval</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </AdvertiserFilterCard>

      <CampaignTable campaigns={filteredCampaigns} onDuplicate={duplicateCampaign} />
    </div>
  )
}

function CampaignTable({
  campaigns,
  onDuplicate,
}: {
  campaigns: Campaign[]
  onDuplicate: (campaign: Campaign) => void
}) {
  return (
    <Card className="overflow-hidden rounded-xl border-border bg-surface py-0 shadow-none">
      <div className="border-b border-border p-5">
        <h2 className="text-xl font-semibold text-primary-text">Demand routes</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">Budget, reach, and engagement by campaign.</p>
      </div>

      {campaigns.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px]">
            <thead className="h-12 border-b border-border bg-surface-secondary text-left text-xs font-medium uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-5">Campaign</th>
                <th className="px-5">Status</th>
                <th className="px-5">Budget</th>
                <th className="px-5">Reach</th>
                <th className="px-5">Engagement</th>
                <th className="px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign, index) => (
                <CampaignRow key={campaign.id} campaign={campaign} delay={index * 0.03} onDuplicate={onDuplicate} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <AdvertiserStatePanel
          icon={IconChartBar}
          title="No campaigns matched"
          description="Create a campaign or clear filters to restore the demand route list."
          action={
            <Button asChild>
              <Link href="/dashboard/advertiser/campaigns/create">
                <IconPlus className="size-4" stroke={1.75} />
                Create campaign
              </Link>
            </Button>
          }
          embedded
        />
      )}
    </Card>
  )
}

function CampaignRow({
  campaign,
  delay,
  onDuplicate,
}: {
  campaign: Campaign
  delay: number
  onDuplicate: (campaign: Campaign) => void
}) {
  const spendShare = campaign.budget > 0 ? Math.min(100, Math.round(((campaign.spent || 0) / campaign.budget) * 100)) : 0

  return (
    <motion.tr
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...pageTransition, delay }}
      className="h-[76px] border-b border-border last:border-0 hover:bg-surface-secondary"
    >
      <td className="px-5">
        <div className="flex min-w-0 items-center gap-4">
          <div className="grid size-11 shrink-0 place-items-center rounded-md border border-border bg-surface-secondary">
            <IconChartBar className="size-5 text-brand" stroke={1.75} />
          </div>
          <div className="min-w-0">
            <Link href={`/dashboard/advertiser/campaigns/${campaign.id}`} className="truncate text-sm font-semibold text-primary-text hover:text-brand">
              {campaign.name}
            </Link>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {(campaign.targetRegions || []).slice(0, 3).join(", ") || "Global route"}
            </p>
          </div>
        </div>
      </td>
      <td className="px-5">
        <div className="flex flex-col items-start gap-2">
          <StatusBadge status={campaign.status} />
          <PricingBadge model={campaign.pricingModel} />
        </div>
      </td>
      <td className="px-5">
        <div className="w-44 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{formatCurrency(campaign.spent || 0)}</span>
            <span>{spendShare}%</span>
          </div>
          <Progress value={spendShare} className="h-2 bg-surface-secondary" />
          <p className="text-xs text-muted-foreground">of {formatCurrency(campaign.budget)}</p>
        </div>
      </td>
      <td className="px-5">
        <p className="text-sm font-semibold text-primary-text">{formatNumber(campaign.impressions || 0)}</p>
        <p className="mt-1 text-xs text-muted-foreground">requests reached</p>
      </td>
      <td className="px-5">
        <p className="text-sm font-semibold text-primary-text">{formatNumber(campaign.clicks || 0)} clicks</p>
        <p className="mt-1 text-xs text-muted-foreground">{campaign.ctr || 0}% CTR</p>
      </td>
      <td className="px-5">
        <div className="flex justify-end gap-2">
          <Button asChild variant="ghost" size="icon" className="size-10 rounded-md">
            <Link href={`/dashboard/advertiser/campaigns/${campaign.id}`} aria-label={`Open ${campaign.name}`}>
              <IconArrowUpRight className="size-5" stroke={1.75} />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="size-10 rounded-md" onClick={() => onDuplicate(campaign)} aria-label={`Duplicate ${campaign.name}`}>
            <IconCopy className="size-5" stroke={1.75} />
          </Button>
        </div>
      </td>
    </motion.tr>
  )
}

function StatusBadge({ status }: { status: CampaignStatus }) {
  const statusStyles: Record<string, string> = {
    ACTIVE: "border-success/30 bg-success/10 text-success",
    PAUSED: "border-warning/30 bg-warning/10 text-warning",
    DRAFT: "border-border bg-surface-secondary text-muted-foreground",
    PENDING_APPROVAL: "border-warning/30 bg-warning/10 text-warning",
    COMPLETED: "border-brand/30 bg-brand/10 text-brand",
    CANCELLED: "border-danger/30 bg-danger/10 text-danger",
    REJECTED: "border-danger/30 bg-danger/10 text-danger",
  }

  const StatusIcon = status === "ACTIVE" ? IconPlayerPlay : status === "PAUSED" ? IconPlayerPause : IconChartBar

  return (
    <Badge variant="outline" className={cn("rounded-md capitalize", statusStyles[status] || "border-border bg-surface-secondary text-muted-foreground")}>
      <StatusIcon className="mr-1 size-3" stroke={1.75} />
      {status.replaceAll("_", " ").toLowerCase()}
    </Badge>
  )
}

function PricingBadge({ model }: { model: PricingModel }) {
  return (
    <Badge variant="outline" className="rounded-md border-border bg-surface-secondary text-muted-foreground">
      {model}
    </Badge>
  )
}

function CampaignsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-lg bg-surface-secondary" />
        ))}
      </div>
      <div className="h-20 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="h-[520px] animate-pulse rounded-xl bg-surface-secondary" />
    </div>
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
