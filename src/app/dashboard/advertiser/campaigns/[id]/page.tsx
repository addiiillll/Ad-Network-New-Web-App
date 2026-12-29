"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  IconArrowLeft,
  IconArrowUpRight,
  IconCalendar,
  IconChartBar,
  IconCircleCheck,
  IconEdit,
  IconExternalLink,
  IconEye,
  IconFileText,
  IconMapPin,
  IconMouse,
  IconPhoto,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlus,
  IconTargetArrow,
  IconVideo,
  IconWallet,
} from "@tabler/icons-react"

import {
  AdvertiserMetricCard,
  AdvertiserPageHeader,
  AdvertiserStatePanel,
  pageTransition,
} from "@/components/advertiser/advertiser-page-ui"
import { Loader, Spinner } from "@/components/ui/loader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Ad, AdFormat, Campaign } from "@/lib/types"
import { cn } from "@/lib/utils"

type CampaignDetails = Campaign & {
  geoTargetingType?: string
  targetCountries?: string[]
  targetStates?: string[]
  targetCities?: string[]
  targetPincodes?: string[]
  targetCategoryNames?: string[]
  targetRegionNames?: string[]
  ads?: Ad[]
  placements?: Array<{
    id: string
    adSpaceName: string
    publisherName: string
    publisherUrl: string
    impressions: number
    clicks: number
    conversions: number
    cost: number
    isActive: boolean
  }>
}

export default function CampaignDetailsPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const campaignId = params.id
  const [campaign, setCampaign] = useState<CampaignDetails | null>(null)
  const [ads, setAds] = useState<Ad[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  useEffect(() => {
    if (campaignId) fetchCampaignDetails()
  }, [campaignId])

  const fetchCampaignDetails = async () => {
    try {
      setIsLoading(true)
      setError("")
      const [campaignResponse, adsResponse] = await Promise.all([
        fetch(`/api/advertiser/campaigns/${campaignId}`),
        fetch(`/api/advertiser/ads?campaignId=${campaignId}`),
      ])

      const campaignData = await campaignResponse.json()
      if (!campaignResponse.ok) {
        if (campaignResponse.status === 404) {
          toast.error("Campaign not found")
          router.push("/dashboard/advertiser/campaigns")
          return
        }
        throw new Error(campaignData.message || "Failed to fetch campaign")
      }

      const adsData = adsResponse.ok ? await adsResponse.json() : { ads: [] }
      setCampaign(campaignData.campaign)
      setAds(adsData.ads || campaignData.campaign?.ads || [])
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load campaign details"
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStatusChange = async (newStatus: "ACTIVE" | "PAUSED") => {
    if (!campaign) return

    if (newStatus === "ACTIVE" && ads.filter((ad) => ad.isActive).length === 0) {
      toast.error("Create and activate at least one ad before activating this campaign")
      return
    }

    try {
      setIsUpdatingStatus(true)
      const response = await fetch(`/api/advertiser/campaigns/${campaignId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || data.error || "Failed to update campaign status")

      setCampaign((current) => current ? { ...current, status: newStatus } : current)
      toast.success(`Campaign ${newStatus.toLowerCase()}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update campaign status")
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const toggleAdStatus = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/advertiser/ads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to update ad")

      setAds((current) => current.map((ad) => ad.id === id ? { ...ad, isActive: data.ad?.isActive ?? isActive } : ad))
      toast.success(`Ad ${isActive ? "activated" : "paused"}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update ad")
    }
  }

  const spendShare = useMemo(() => {
    if (!campaign || campaign.budget <= 0) return 0
    return Math.min(100, Math.round(((campaign.spent || 0) / campaign.budget) * 100))
  }, [campaign])

  if (isLoading) return <Loader label="Loading campaign" fullscreen />

  if (error) {
    return (
      <AdvertiserStatePanel
        title="We could not load this campaign"
        description={error}
        action={<Button onClick={fetchCampaignDetails}>Retry</Button>}
      />
    )
  }

  if (!campaign) {
    return (
      <AdvertiserStatePanel
        title="Campaign not found"
        description="This campaign does not exist, or it belongs to another account."
        action={<Button asChild><Link href="/dashboard/advertiser/campaigns">Back to campaigns</Link></Button>}
      />
    )
  }

  const activeAds = ads.filter((ad) => ad.isActive).length
  const canPause = campaign.status === "ACTIVE"
  const canActivate = campaign.status === "PAUSED" || campaign.status === "PENDING" || campaign.status === "DRAFT"

  return (
    <div className="space-y-6">
      <AdvertiserPageHeader
        eyebrow="Campaigns"
        title={campaign.name}
        description="Status, ads, spend and where it is running."
        actions={
          <>
            <Button asChild variant="outline" className="h-11 rounded-md border-border px-5 text-sm font-medium">
              <Link href="/dashboard/advertiser/campaigns">
                <IconArrowLeft className="size-4" stroke={1.75} />
                Campaigns
              </Link>
            </Button>
            <StatusAction
              canActivate={canActivate}
              canPause={canPause}
              isUpdating={isUpdatingStatus}
              onStatusChange={handleStatusChange}
            />
            <Button asChild variant="outline" className="h-11 rounded-md border-border px-5 text-sm font-medium">
              <Link href={`/dashboard/advertiser/campaigns/${campaign.id}/edit`}>
                <IconEdit className="size-4" stroke={1.75} />
                Edit
              </Link>
            </Button>
            <Button asChild className="h-11 rounded-md px-6 text-sm font-semibold">
              <Link href={`/dashboard/advertiser/campaigns/${campaign.id}/ads/create`}>
                <IconPlus className="size-4" stroke={1.75} />
                Create ad
              </Link>
            </Button>
          </>
        }
      />

      <ReadinessPanel campaign={campaign} activeAds={activeAds} totalAds={ads.length} spendShare={spendShare} />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdvertiserMetricCard label="Spent" value={formatCurrency(campaign.spent || 0)} helper={`of ${formatCurrency(campaign.budget)} budget`} icon={IconWallet} />
        <AdvertiserMetricCard label="Impressions" value={formatNumber(campaign.impressions || 0)} helper="Times your ads were shown" icon={IconEye} delay={0.04} />
        <AdvertiserMetricCard label="Clicks" value={formatNumber(campaign.clicks || 0)} helper={`${(campaign.ctr || 0).toFixed(2)}% click-through rate`} icon={IconMouse} delay={0.08} />
        <AdvertiserMetricCard label="Conversions" value={formatNumber(campaign.conversions || 0)} helper={`${formatCurrency(campaign.costPerConversion || 0)} CPA`} icon={IconTargetArrow} delay={0.12} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <CampaignInfoCard campaign={campaign} spendShare={spendShare} />
          <CreativeList
            ads={ads}
            campaignId={campaign.id}
            onToggle={toggleAdStatus}
          />
          <PlacementCard placements={campaign.placements || []} />
        </div>

        <div className="space-y-6">
          <ScheduleCard campaign={campaign} />
          <TargetingCard campaign={campaign} />
          <QuickActions campaignId={campaign.id} />
        </div>
      </section>
    </div>
  )
}

function StatusAction({
  canActivate,
  canPause,
  isUpdating,
  onStatusChange,
}: {
  canActivate: boolean
  canPause: boolean
  isUpdating: boolean
  onStatusChange: (status: "ACTIVE" | "PAUSED") => void
}) {
  if (canPause) {
    return (
      <Button variant="outline" className="h-11 rounded-md border-border px-5 text-sm font-medium" onClick={() => onStatusChange("PAUSED")} disabled={isUpdating}>
        {isUpdating ? <Spinner size="sm" /> : <IconPlayerPause className="size-4" stroke={1.75} />}
        Pause
      </Button>
    )
  }

  if (canActivate) {
    return (
      <Button className="h-11 rounded-md px-6 text-sm font-semibold" onClick={() => onStatusChange("ACTIVE")} disabled={isUpdating}>
        {isUpdating ? <Spinner size="sm" /> : <IconPlayerPlay className="size-4" stroke={1.75} />}
        Activate
      </Button>
    )
  }

  return null
}

function ReadinessPanel({
  campaign,
  activeAds,
  totalAds,
  spendShare,
}: {
  campaign: CampaignDetails
  activeAds: number
  totalAds: number
  spendShare: number
}) {
  const hasCreatives = totalAds > 0
  const hasActiveCreative = activeAds > 0
  const hasBudget = (campaign.remainingBudget || campaign.budget) > 0
  const isDelivering = campaign.status === "ACTIVE"
  const complete = [hasCreatives, hasActiveCreative, hasBudget, isDelivering].filter(Boolean).length

  return (
    <Card className="gap-0 rounded-2xl border-border bg-surface p-5 md:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-lg border border-border bg-surface-secondary">
            <IconChartBar className="size-6 text-brand" stroke={1.75} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-lg font-semibold text-primary-text">Is it ready to run?</h2>
              <StatusBadge status={campaign.status} />
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-text">
              A campaign runs once it is approved, active, has budget left and has at least one active ad.
            </p>
          </div>
        </div>
        <div className="w-full shrink-0 space-y-2 lg:w-72">
          <div className="flex justify-between eyebrow">
            <span>Budget used</span>
            <span>{spendShare}%</span>
          </div>
          <Progress value={spendShare} className="h-2 bg-surface-secondary" />
        </div>
      </div>

      <div className="mt-6 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-4">
        {[
          { label: "Ad added", complete: hasCreatives, value: `${totalAds} total` },
          { label: "Active ad", complete: hasActiveCreative, value: `${activeAds} active` },
          { label: "Budget available", complete: hasBudget, value: formatCurrency(campaign.remainingBudget || 0) },
          { label: "Status", complete: isDelivering, value: campaign.status.toLowerCase().replaceAll("_", " ") },
        ].map((item) => (
          <div key={item.label} className="bg-surface p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow">{item.label}</p>
              <IconCircleCheck className={cn("size-5", item.complete ? "text-success" : "text-muted-text")} stroke={1.75} />
            </div>
            <p className="mt-2 text-sm font-semibold text-primary-text">{item.value}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}

function CampaignInfoCard({ campaign, spendShare }: { campaign: CampaignDetails; spendShare: number }) {
  return (
    <Card className="gap-0 rounded-2xl border-border bg-surface p-6">
      <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-primary-text">Campaign information</h2>
          <p className="mt-1 text-sm leading-6 text-muted-text">
            {campaign.description || "No campaign description provided."}
          </p>
        </div>
        <Badge variant="outline" className="w-fit rounded-md border-border bg-surface-secondary text-muted-text">
          {campaign.pricingModel}
        </Badge>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <InfoTile label="Bid amount" value={formatCurrency(campaign.bidAmount)} />
        <InfoTile label="Daily budget" value={campaign.dailyBudget ? formatCurrency(campaign.dailyBudget) : "No daily limit"} />
        <InfoTile label="Remaining budget" value={formatCurrency(campaign.remainingBudget || 0)} />
        <InfoTile label="Cost per click" value={formatCurrency(campaign.costPerClick || 0)} />
      </div>

      <div className="mt-6 rounded-lg border border-border bg-surface-secondary p-4">
        <div className="flex justify-between eyebrow">
          <span>Budget</span>
          <span>{spendShare}%</span>
        </div>
        <Progress value={spendShare} className="mt-3 h-2 bg-surface" />
      </div>
    </Card>
  )
}

function CreativeList({
  ads,
  campaignId,
  onToggle,
}: {
  ads: Ad[]
  campaignId: string
  onToggle: (id: string, isActive: boolean) => void
}) {
  return (
    <Card className="gap-0 overflow-hidden rounded-2xl border-border bg-surface py-0">
      <div className="flex flex-col gap-4 border-b border-border p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-primary-text">Ads</h2>
          <p className="mt-1 text-sm leading-6 text-muted-text">The ads in this campaign.</p>
        </div>
        <Button asChild className="h-11 rounded-md px-6 text-sm font-semibold">
          <Link href={`/dashboard/advertiser/campaigns/${campaignId}/ads/create`}>
            <IconPlus className="size-4" stroke={1.75} />
            Create ad
          </Link>
        </Button>
      </div>

      {ads.length ? (
        <div className="divide-y divide-border">
          {ads.map((ad, index) => (
            <CreativeRow key={ad.id} ad={ad} delay={index * 0.03} onToggle={onToggle} />
          ))}
        </div>
      ) : (
        <AdvertiserStatePanel
          icon={IconPhoto}
          title="No ads yet"
          description="Create an ad before you activate this campaign."
          action={
            <Button asChild>
              <Link href={`/dashboard/advertiser/campaigns/${campaignId}/ads/create`}>
                <IconPlus className="size-4" stroke={1.75} />
                Create ad
              </Link>
            </Button>
          }
          embedded
        />
      )}
    </Card>
  )
}

function CreativeRow({
  ad,
  delay,
  onToggle,
}: {
  ad: Ad
  delay: number
  onToggle: (id: string, isActive: boolean) => void
}) {
  const FormatIcon = getFormatIcon(ad.format)

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...pageTransition, delay }}
      className="grid gap-4 p-5 transition-colors hover:bg-surface-secondary md:grid-cols-[minmax(0,1fr)_180px_120px] md:items-center"
    >
      <div className="flex min-w-0 gap-4">
        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md border border-border bg-surface-secondary">
          {ad.imageUrl ? (
            <img src={ad.imageUrl} alt={ad.altText || ad.title} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center">
              <FormatIcon className="size-6 text-brand" stroke={1.75} />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-primary-text">{ad.title}</p>
            <FormatBadge format={ad.format} icon={FormatIcon} />
          </div>
          <p className="mt-1 text-xs text-muted-text">{ad.width}x{ad.height} {ad.isResponsive ? "responsive" : ""}</p>
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-primary-text">{formatNumber(ad.impressions || 0)} impressions</p>
        <p className="mt-1 text-xs text-muted-text">{(ad.ctr || 0).toFixed(2)}% CTR</p>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Switch checked={ad.isActive} onCheckedChange={(checked) => onToggle(ad.id, checked)} />
      </div>
    </motion.div>
  )
}

function PlacementCard({ placements }: { placements: NonNullable<CampaignDetails["placements"]> }) {
  return (
    <Card className="gap-0 overflow-hidden rounded-2xl border-border bg-surface py-0">
      <div className="border-b border-border p-5">
        <h2 className="font-display text-lg font-semibold text-primary-text">Where it ran</h2>
        <p className="mt-1 text-sm leading-6 text-muted-text">The sites this campaign has appeared on.</p>
      </div>

      {placements.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px]">
            <thead className="h-12 border-b border-border bg-surface-secondary text-left eyebrow">
              <tr>
                <th className="px-5">Placement</th>
                <th className="px-5">Publisher</th>
                <th className="px-5">Impressions</th>
                <th className="px-5">Clicks</th>
                <th className="px-5 text-right">Cost</th>
              </tr>
            </thead>
            <tbody>
              {placements.map((placement) => (
                <tr key={placement.id} className="h-[64px] border-b border-border last:border-0 hover:bg-surface-secondary">
                  <td className="px-5 text-sm font-semibold text-primary-text">{placement.adSpaceName}</td>
                  <td className="px-5 text-sm text-muted-text">{placement.publisherName}</td>
                  <td className="px-5 text-sm text-primary-text">{formatNumber(placement.impressions)}</td>
                  <td className="px-5 text-sm text-primary-text">{formatNumber(placement.clicks)}</td>
                  <td className="px-5 text-right text-sm font-semibold text-primary-text">{formatCurrency(placement.cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <AdvertiserStatePanel
          icon={IconMapPin}
          title="No placements yet"
          description="Sites appear here once the campaign starts running."
          embedded
        />
      )}
    </Card>
  )
}

function ScheduleCard({ campaign }: { campaign: CampaignDetails }) {
  return (
    <Card className="gap-0 rounded-2xl border-border bg-surface p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-primary-text">Schedule</h2>
          <p className="mt-1 text-sm leading-6 text-muted-text">Start, end and created dates.</p>
        </div>
        <IconCalendar className="size-5 text-brand" stroke={1.75} />
      </div>
      <div className="mt-5 space-y-3">
        <InfoTile label="Start date" value={formatDate(campaign.startDate)} />
        <InfoTile label="End date" value={formatDate(campaign.endDate)} />
        <InfoTile label="Created" value={formatDate(campaign.createdAt)} />
      </div>
    </Card>
  )
}

function TargetingCard({ campaign }: { campaign: CampaignDetails }) {
  return (
    <Card className="gap-0 rounded-2xl border-border bg-surface p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-primary-text">Targeting</h2>
          <p className="mt-1 text-sm leading-6 text-muted-text">Who can see this campaign.</p>
        </div>
        <IconTargetArrow className="size-5 text-brand" stroke={1.75} />
      </div>

      <div className="mt-5 space-y-4">
        <BadgeList title="Locations" items={campaign.targetRegionNames || campaign.targetRegions || []} />
        <BadgeList title="Categories" items={campaign.targetCategoryNames || campaign.targetCategories || []} />
      </div>
    </Card>
  )
}

function QuickActions({ campaignId }: { campaignId: string }) {
  return (
    <Card className="gap-0 rounded-2xl border-border bg-surface p-6">
      <h2 className="font-display text-lg font-semibold text-primary-text">Shortcuts</h2>
      <div className="mt-5 space-y-3">
        <ActionLink href={`/dashboard/advertiser/campaigns/${campaignId}/edit`} label="Edit campaign" icon={IconEdit} />
        <ActionLink href={`/dashboard/advertiser/analytics?campaignId=${campaignId}`} label="Open analytics" icon={IconChartBar} />
        <ActionLink href="/dashboard/advertiser/billing" label="Review billing" icon={IconWallet} />
      </div>
    </Card>
  )
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface-secondary p-4">
      <p className="eyebrow">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6 text-primary-text">{value}</p>
    </div>
  )
}

function BadgeList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="eyebrow">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.length ? (
          items.map((item) => (
            <Badge key={item} variant="outline" className="rounded-md border-border bg-surface-secondary text-primary-text">
              {item}
            </Badge>
          ))
        ) : (
          <span className="text-sm text-muted-text">None</span>
        )}
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "border-success/30 bg-success/10 text-success",
    PAUSED: "border-warning/30 bg-warning/10 text-warning",
    DRAFT: "border-border bg-surface-secondary text-muted-text",
    PENDING: "border-warning/30 bg-warning/10 text-warning",
    PENDING_APPROVAL: "border-warning/30 bg-warning/10 text-warning",
    COMPLETED: "border-brand/30 bg-brand/10 text-brand",
    CANCELLED: "border-danger/30 bg-danger/10 text-danger",
    REJECTED: "border-danger/30 bg-danger/10 text-danger",
  }

  return (
    <Badge variant="outline" className={cn("rounded-md capitalize", styles[status] || "border-border bg-surface-secondary text-muted-text")}>
      {status.replaceAll("_", " ").toLowerCase()}
    </Badge>
  )
}

function FormatBadge({ format, icon: Icon }: { format: AdFormat; icon: React.ComponentType<{ className?: string; stroke?: number }> }) {
  return (
    <Badge variant="outline" className="rounded-md border-border bg-surface-secondary text-muted-text">
      <Icon className="mr-1 size-3" stroke={1.75} />
      {format.toLowerCase()}
    </Badge>
  )
}

function ActionLink({
  href,
  label,
  icon: Icon,
}: {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string; stroke?: number }>
}) {
  return (
    <Link
      href={href}
      className="flex min-h-11 items-center justify-between rounded-xl border border-border bg-surface-secondary/40 px-4 text-sm font-medium text-primary-text transition-colors hover:border-brand/40 hover:text-brand"
    >
      <span className="flex items-center gap-2">
        <Icon className="size-4" stroke={1.75} />
        {label}
      </span>
      <IconArrowUpRight className="size-4" stroke={1.75} />
    </Link>
  )
}

function getFormatIcon(format: AdFormat) {
  if (format === "VIDEO") return IconVideo
  if (format === "NATIVE") return IconFileText
  if (format === "POPUP") return IconExternalLink
  return IconPhoto
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value || 0)
}

function formatDate(date: string | Date | null | undefined) {
  if (!date) return "Not set"
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return "Not set"
  return parsed.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}
