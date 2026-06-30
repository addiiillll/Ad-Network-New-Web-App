"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import {
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  MousePointer,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Target,
  Video,
} from "lucide-react"

import {
  AdvertiserMetricCard,
  AdvertiserPageHeader,
  AdvertiserStatePanel,
} from "@/components/advertiser/advertiser-page-ui"
import { AdSizeSelector } from "@/components/ui/ad-size-selector"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ImageUpload } from "@/components/ui/image-upload"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader } from "@/components/ui/loader"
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

const dialogInput = "h-12 rounded-xl border-border bg-background px-4"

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
    const active = ads.filter((ad) => ad.isActive).length
    return { impressions, clicks, active }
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
      setAds(ads.map((ad) => (ad.id === id ? { ...ad, isActive: data.ad?.isActive ?? isActive } : ad)))
      toast.success(`Creative ${isActive ? "activated" : "paused"}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update creative")
    }
  }

  if (isLoading) return <Loader label="Loading creatives" fullscreen />

  if (error) {
    return (
      <AdvertiserStatePanel
        title="Creative flow interrupted"
        description={error}
        action={
          <Button onClick={fetchAds} className="h-10 rounded-full px-5 text-sm font-semibold">
            Retry
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-8">
      <AdvertiserPageHeader
        eyebrow="Advertiser · Creatives"
        title="Ads"
        description="Review creative assets, activation state, and response signals before delivery."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchAds}
              className="h-9 rounded-full border-border px-4 text-sm font-medium"
            >
              <RefreshCw className="size-4" />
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

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdvertiserMetricCard label="Creatives" value={ads.length} helper="Registered for delivery" icon={ImageIcon} />
        <AdvertiserMetricCard label="Active" value={summary.active} helper="Currently eligible" icon={Target} />
        <AdvertiserMetricCard label="Requests" value={formatNumber(summary.impressions)} helper="Impressions logged" icon={Eye} />
        <AdvertiserMetricCard label="Verified clicks" value={formatNumber(summary.clicks)} helper="Creative click signals" icon={MousePointer} />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-text" />
          <Input
            placeholder="Search creatives or campaigns"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="h-11 rounded-full border-border bg-surface pl-10"
          />
        </div>
        <Select value={formatFilter} onValueChange={setFormatFilter}>
          <SelectTrigger className="h-11 rounded-full border-border bg-surface md:w-52">
            <SlidersHorizontal className="mr-1 size-4 text-muted-text" />
            <SelectValue placeholder="Format" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="all">All formats</SelectItem>
            <SelectItem value="BANNER">Banner</SelectItem>
            <SelectItem value="VIDEO">Video</SelectItem>
            <SelectItem value="NATIVE">Native</SelectItem>
            <SelectItem value="POPUP">Popup</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredAds.length ? (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredAds.map((ad) => (
            <CreativeCard key={ad.id} ad={ad} onToggle={toggleAdStatus} />
          ))}
        </section>
      ) : (
        <AdvertiserStatePanel
          title="No creatives matched"
          description="Create a creative or adjust filters to restore the asset list."
        />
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
        <Button size="sm" className="h-9 rounded-full px-4 text-sm font-semibold">
          <Plus className="size-4" />
          New creative
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-border bg-surface sm:max-w-[720px]">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-medium text-primary-text">Create creative</DialogTitle>
          <DialogDescription className="text-secondary-text">
            Attach a creative asset to an approved campaign route.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-2">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Campaign">
              <Select value={newAd.campaignId} onValueChange={(value) => setNewAd({ ...newAd, campaignId: value })}>
                <SelectTrigger className="h-12 rounded-xl border-border bg-background">
                  <SelectValue placeholder="Select campaign" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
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
                <SelectTrigger className="h-12 rounded-xl border-border bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="BANNER">Banner</SelectItem>
                  <SelectItem value="VIDEO">Video</SelectItem>
                  <SelectItem value="NATIVE">Native</SelectItem>
                  <SelectItem value="POPUP">Popup</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </div>

          <FormField label="Creative title">
            <Input value={newAd.title} onChange={(event) => setNewAd({ ...newAd, title: event.target.value })} className={dialogInput} />
          </FormField>

          <FormField label="Description">
            <Textarea value={newAd.description} onChange={(event) => setNewAd({ ...newAd, description: event.target.value })} className="min-h-24 resize-none rounded-xl border-border bg-background px-4 py-3" />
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
              <Input value={newAd.videoUrl} onChange={(event) => setNewAd({ ...newAd, videoUrl: event.target.value })} className={dialogInput} />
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
            <Input type="url" value={newAd.clickUrl} onChange={(event) => setNewAd({ ...newAd, clickUrl: event.target.value })} className={dialogInput} />
          </FormField>

          <FormField label="Alt text">
            <Input value={newAd.altText} onChange={(event) => setNewAd({ ...newAd, altText: event.target.value })} className={dialogInput} />
          </FormField>
        </div>

        <DialogFooter>
          <Button onClick={onCreate} className="h-11 rounded-full px-6 text-sm font-semibold">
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

function CreativeCard({ ad, onToggle }: { ad: Ad; onToggle: (id: string, isActive: boolean) => void }) {
  const FormatIcon = getFormatIcon(ad.format)

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-surface transition-colors duration-200 hover:border-brand/40">
      <div className="relative aspect-[16/10] border-b border-border bg-surface-secondary/40">
        {ad.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ad.imageUrl} alt={ad.altText || ad.title} className="h-full w-full object-cover" />
        ) : ad.videoUrl ? (
          <div className="flex h-full flex-col items-center justify-center gap-2">
            <Video className="size-9 text-brand" />
            <span className="eyebrow">Video creative</span>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageIcon className="size-10 text-muted-text" />
          </div>
        )}
        <div className="absolute left-4 top-4">
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-primary-text">
            <FormatIcon className="size-3" />
            {ad.format.toLowerCase()}
          </span>
        </div>
        <div className="absolute right-4 top-4 rounded-full border border-border bg-surface p-1">
          <Switch checked={ad.isActive} onCheckedChange={(checked) => onToggle(ad.id, checked)} />
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-medium text-primary-text">{ad.title}</h2>
            <p className="mt-1 truncate text-xs text-muted-text">{ad.campaignName || "Unassigned campaign"}</p>
          </div>
          <span
            className={cn(
              "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
              ad.isActive ? "border-brand/30 bg-brand/10 text-brand" : "border-border bg-surface-secondary text-muted-text"
            )}
          >
            {ad.isActive ? "active" : "paused"}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-border pt-5">
          <MiniMetric label="Reach" value={formatNumber(ad.impressions || 0)} />
          <MiniMetric label="Clicks" value={formatNumber(ad.clicks || 0)} />
          <MiniMetric label="CTR" value={`${(ad.ctr || 0).toFixed(2)}%`} />
        </div>
      </div>
    </article>
  )
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="eyebrow">{label}</p>
      <p className="mt-2 text-sm font-semibold text-primary-text">{value}</p>
    </div>
  )
}

function getFormatIcon(format: AdFormat) {
  if (format === "VIDEO") return Video
  if (format === "NATIVE") return FileText
  if (format === "POPUP") return ExternalLink
  return ImageIcon
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value || 0)
}
