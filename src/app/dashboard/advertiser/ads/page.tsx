"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  IconCopy,
  IconExternalLink,
  IconEye,
  IconFileText,
  IconFilter,
  IconPhoto,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTargetArrow,
  IconVideo,
} from "@tabler/icons-react"

import {
  AdvertiserFilterCard,
  AdvertiserMetricCard,
  AdvertiserPageHeader,
  AdvertiserStatePanel,
  pageTransition,
} from "@/components/advertiser/advertiser-page-ui"
import { AdSizeSelector } from "@/components/ui/ad-size-selector"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ImageUpload } from "@/components/ui/image-upload"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Ad, AdCategory, AdFormat, AdSizeType, Campaign } from "@/lib/types"
import { AdSize } from "@/lib/ad-sizes"
import { cn } from "@/lib/utils"

type NewAdState = {
  campaignId: string
  title: string
  description: string
  imageUrl: string
  imagePublicId: string
  videoUrl: string
  clickUrl: string
  format: AdFormat
  sizeType?: AdSizeType
  category?: AdCategory
  width: number
  height: number
  isResponsive: boolean
  altText: string
}

const emptyAd: NewAdState = {
  campaignId: "",
  title: "",
  description: "",
  imageUrl: "",
  imagePublicId: "",
  videoUrl: "",
  clickUrl: "",
  format: "BANNER",
  sizeType: undefined,
  category: undefined,
  width: 728,
  height: 90,
  isResponsive: false,
  altText: "",
}

export default function AdsPage() {
  const [ads, setAds] = useState<Ad[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [formatFilter, setFormatFilter] = useState("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newAd, setNewAd] = useState<NewAdState>(emptyAd)
  const [selectedAdSize, setSelectedAdSize] = useState<AdSize | undefined>()

  useEffect(() => {
    fetchAds()
    fetchCampaigns()
  }, [])

  const fetchAds = async () => {
    try {
      setIsLoading(true)
      setError("")
      const response = await fetch("/api/advertiser/ads")
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to fetch ads")
      setAds(data.ads || [])
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load ads"
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCampaigns = async () => {
    try {
      const response = await fetch("/api/advertiser/campaigns")
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to fetch campaigns")
      setCampaigns(data.campaigns || [])
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load campaigns")
    }
  }

  const filteredAds = useMemo(() => {
    return ads.filter((ad) => {
      const matchesSearch = searchTerm
        ? ad.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (ad.campaignName || "").toLowerCase().includes(searchTerm.toLowerCase())
        : true
      const matchesFormat = formatFilter === "all" || ad.format === formatFilter
      return matchesSearch && matchesFormat
    })
  }, [ads, formatFilter, searchTerm])

  const summary = useMemo(() => {
    const impressions = ads.reduce((sum, ad) => sum + (ad.impressions || 0), 0)
    const clicks = ads.reduce((sum, ad) => sum + (ad.clicks || 0), 0)
    const conversions = ads.reduce((sum, ad) => sum + (ad.conversions || 0), 0)
    const active = ads.filter((ad) => ad.isActive).length

    return { impressions, clicks, conversions, active }
  }, [ads])

  const handleCreateAd = async () => {
    try {
      if (!newAd.title || !newAd.clickUrl || !newAd.campaignId) {
        toast.error("Title, campaign, and click URL are required")
        return
      }
      if (newAd.format === "VIDEO" && !newAd.videoUrl) {
        toast.error("Video URL is required for video ads")
        return
      }
      if (newAd.format !== "VIDEO" && !newAd.imageUrl) {
        toast.error("Image asset is required for non-video ads")
        return
      }

      const response = await fetch("/api/advertiser/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newAd,
          imageUrl: newAd.imageUrl || undefined,
          videoUrl: newAd.videoUrl || undefined,
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to create ad")

      await fetchAds()
      setIsCreateDialogOpen(false)
      setNewAd(emptyAd)
      setSelectedAdSize(undefined)
      toast.success("Creative created")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create ad")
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
      if (!response.ok) throw new Error(data.message || "Failed to update ad status")

      setAds(ads.map((ad) => ad.id === id ? { ...ad, isActive: data.ad?.isActive ?? isActive } : ad))
      toast.success(`Creative ${isActive ? "activated" : "paused"}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update creative")
    }
  }

  const duplicateAd = (ad: Ad) => {
    const duplicated: Ad = {
      ...ad,
      id: `local-${Date.now()}`,
      title: `${ad.title} (Copy)`,
      isActive: false,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      createdAt: new Date(),
    }

    setAds([duplicated, ...ads])
    toast.success("Creative duplicated locally")
  }

  if (isLoading) return <AdsSkeleton />

  if (error) {
    return (
      <AdvertiserStatePanel
        title="Creative flow interrupted"
        description={error}
        action={<Button onClick={fetchAds}>Retry</Button>}
      />
    )
  }

  return (
    <div className="space-y-6">
      <AdvertiserPageHeader
        eyebrow="Advertiser Creatives"
        title="Ads"
        description="Review creative assets, activation state, and response signals before they enter delivery."
        actions={
          <>
            <Button variant="outline" className="h-11 rounded-md border-border" onClick={fetchAds}>
              <IconRefresh className="size-4" stroke={1.75} />
              Refresh
            </Button>
            <CreateAdDialog
              campaigns={campaigns}
              open={isCreateDialogOpen}
              onOpenChange={setIsCreateDialogOpen}
              newAd={newAd}
              setNewAd={setNewAd}
              selectedAdSize={selectedAdSize}
              setSelectedAdSize={setSelectedAdSize}
              onCreate={handleCreateAd}
            />
          </>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdvertiserMetricCard label="Creative Volume" value={ads.length} helper="Assets registered for delivery" icon={IconPhoto} />
        <AdvertiserMetricCard label="Active Creatives" value={summary.active} helper="Assets currently eligible" icon={IconTargetArrow} delay={0.04} />
        <AdvertiserMetricCard label="Requests Reached" value={formatNumber(summary.impressions)} helper="Creative impressions logged" icon={IconEye} delay={0.08} />
        <AdvertiserMetricCard label="Verified Clicks" value={formatNumber(summary.clicks)} helper="Creative click signals" icon={IconExternalLink} delay={0.12} />
      </section>

      <AdvertiserFilterCard>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" stroke={1.75} />
            <Input
              placeholder="Search creatives or campaigns"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="h-11 rounded-md border-border bg-surface-secondary pl-10"
            />
          </div>
          <Select value={formatFilter} onValueChange={setFormatFilter}>
            <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary md:w-52">
              <IconFilter className="mr-2 size-4 text-brand" stroke={1.75} />
              <SelectValue placeholder="Format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All formats</SelectItem>
              <SelectItem value="BANNER">Banner</SelectItem>
              <SelectItem value="VIDEO">Video</SelectItem>
              <SelectItem value="NATIVE">Native</SelectItem>
              <SelectItem value="POPUP">Popup</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </AdvertiserFilterCard>

      {filteredAds.length ? (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredAds.map((ad, index) => (
            <CreativeCard key={ad.id} ad={ad} delay={index * 0.03} onToggle={toggleAdStatus} onDuplicate={duplicateAd} />
          ))}
        </section>
      ) : (
        <Card className="rounded-xl border-border bg-surface shadow-none">
          <AdvertiserStatePanel
            icon={IconPhoto}
            title="No creatives matched"
            description="Create a creative or adjust filters to restore the asset list."
            embedded
          />
        </Card>
      )}
    </div>
  )
}

function CreateAdDialog({
  campaigns,
  open,
  onOpenChange,
  newAd,
  setNewAd,
  selectedAdSize,
  setSelectedAdSize,
  onCreate,
}: {
  campaigns: Campaign[]
  open: boolean
  onOpenChange: (open: boolean) => void
  newAd: NewAdState
  setNewAd: (ad: NewAdState) => void
  selectedAdSize: AdSize | undefined
  setSelectedAdSize: (size: AdSize | undefined) => void
  onCreate: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover">
          <IconPlus className="size-4" stroke={1.75} />
          New creative
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-xl border-border bg-surface sm:max-w-[720px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-primary-text">Create creative</DialogTitle>
          <DialogDescription>Attach a creative asset to an approved campaign route.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-2">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Campaign">
              <Select value={newAd.campaignId} onValueChange={(value) => setNewAd({ ...newAd, campaignId: value })}>
                <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary">
                  <SelectValue placeholder="Select campaign" />
                </SelectTrigger>
                <SelectContent>
                  {campaigns.map((campaign) => (
                    <SelectItem key={campaign.id} value={campaign.id}>{campaign.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Format">
              <Select
                value={newAd.format}
                onValueChange={(value) => {
                  const format = value as AdFormat
                  setNewAd({ ...newAd, format })
                  setSelectedAdSize(undefined)
                }}
              >
                <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BANNER">Banner</SelectItem>
                  <SelectItem value="VIDEO">Video</SelectItem>
                  <SelectItem value="NATIVE">Native</SelectItem>
                  <SelectItem value="POPUP">Popup</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </div>

          <FormField label="Creative title">
            <Input value={newAd.title} onChange={(event) => setNewAd({ ...newAd, title: event.target.value })} className="h-11 rounded-md border-border bg-surface-secondary" />
          </FormField>

          <FormField label="Description">
            <Textarea value={newAd.description} onChange={(event) => setNewAd({ ...newAd, description: event.target.value })} className="min-h-24 rounded-md border-border bg-surface-secondary" />
          </FormField>

          <FormField label="Ad size">
            <AdSizeSelector
              selectedSize={selectedAdSize}
              onSizeSelect={(size) => {
                setSelectedAdSize(size)
                setNewAd({
                  ...newAd,
                  width: size.width,
                  height: size.height,
                  sizeType: size.name as AdSizeType,
                  category: size.category as AdCategory,
                  isResponsive: size.width === 0 && size.height === 0,
                })
              }}
            />
          </FormField>

          {newAd.format === "VIDEO" ? (
            <FormField label="Video URL">
              <Input value={newAd.videoUrl} onChange={(event) => setNewAd({ ...newAd, videoUrl: event.target.value })} className="h-11 rounded-md border-border bg-surface-secondary" />
            </FormField>
          ) : selectedAdSize ? (
            <FormField label="Visual asset">
              <ImageUpload
                sizeType={selectedAdSize.name as AdSizeType}
                onUploadSuccess={(url, publicId) => setNewAd({ ...newAd, imageUrl: url, imagePublicId: publicId })}
                onUploadError={(error) => toast.error(error)}
              />
            </FormField>
          ) : null}

          <FormField label="Click URL">
            <Input type="url" value={newAd.clickUrl} onChange={(event) => setNewAd({ ...newAd, clickUrl: event.target.value })} className="h-11 rounded-md border-border bg-surface-secondary" />
          </FormField>

          <FormField label="Alt text">
            <Input value={newAd.altText} onChange={(event) => setNewAd({ ...newAd, altText: event.target.value })} className="h-11 rounded-md border-border bg-surface-secondary" />
          </FormField>
        </div>

        <DialogFooter>
          <Button onClick={onCreate} className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover">
            Create creative
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-primary-text">{label}</Label>
      {children}
    </div>
  )
}

function CreativeCard({
  ad,
  delay,
  onToggle,
  onDuplicate,
}: {
  ad: Ad
  delay: number
  onToggle: (id: string, isActive: boolean) => void
  onDuplicate: (ad: Ad) => void
}) {
  const FormatIcon = getFormatIcon(ad.format)

  return (
    <motion.article initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...pageTransition, delay }}>
      <Card className="overflow-hidden rounded-xl border-border bg-surface shadow-none transition-colors hover:bg-surface-secondary">
        <div className="relative aspect-[16/10] border-b border-border bg-surface-secondary">
          {ad.imageUrl ? (
            <img src={ad.imageUrl} alt={ad.altText || ad.title} className="h-full w-full object-cover" />
          ) : ad.videoUrl ? (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <IconVideo className="size-10 text-brand" stroke={1.75} />
              <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Video creative</span>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <IconPhoto className="size-12 text-muted-foreground" stroke={1.75} />
            </div>
          )}
          <div className="absolute left-4 top-4">
            <FormatBadge format={ad.format} icon={FormatIcon} />
          </div>
          <div className="absolute right-4 top-4 rounded-md border border-border bg-surface p-1">
            <Switch checked={ad.isActive} onCheckedChange={(checked) => onToggle(ad.id, checked)} />
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-primary-text">{ad.title}</h2>
              <p className="mt-1 truncate text-xs text-muted-foreground">{ad.campaignName || "Unassigned campaign"}</p>
            </div>
            <Badge variant="outline" className={cn("rounded-md", ad.isActive ? "border-success/30 bg-success/10 text-success" : "border-border bg-surface-secondary text-muted-foreground")}>
              {ad.isActive ? "active" : "paused"}
            </Badge>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <MiniMetric label="Reach" value={formatNumber(ad.impressions || 0)} />
            <MiniMetric label="Clicks" value={formatNumber(ad.clicks || 0)} />
            <MiniMetric label="CTR" value={`${(ad.ctr || 0).toFixed(2)}%`} />
          </div>

          <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
            <Button variant="ghost" size="icon" className="size-10 rounded-md" aria-label={`Preview ${ad.title}`}>
              <IconEye className="size-5" stroke={1.75} />
            </Button>
            <Button variant="ghost" size="icon" className="size-10 rounded-md" onClick={() => onDuplicate(ad)} aria-label={`Duplicate ${ad.title}`}>
              <IconCopy className="size-5" stroke={1.75} />
            </Button>
          </div>
        </div>
      </Card>
    </motion.article>
  )
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-2 text-sm font-semibold text-primary-text">{value}</p>
    </div>
  )
}

function FormatBadge({ format, icon: Icon }: { format: AdFormat; icon: React.ComponentType<{ className?: string; stroke?: number }> }) {
  return (
    <Badge variant="outline" className="rounded-md border-border bg-surface text-primary-text">
      <Icon className="mr-1 size-3" stroke={1.75} />
      {format.toLowerCase()}
    </Badge>
  )
}

function getFormatIcon(format: AdFormat) {
  if (format === "VIDEO") return IconVideo
  if (format === "NATIVE") return IconFileText
  if (format === "POPUP") return IconExternalLink
  return IconPhoto
}

function AdsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-lg bg-surface-secondary" />
        ))}
      </div>
      <div className="h-20 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-80 animate-pulse rounded-xl bg-surface-secondary" />
        ))}
      </div>
    </div>
  )
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value || 0)
}
