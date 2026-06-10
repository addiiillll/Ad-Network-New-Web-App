"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  IconArrowLeft,
  IconCircleCheck,
  IconExternalLink,
  IconFileText,
  IconPhoto,
  IconRefresh,
  IconRoute,
  IconTargetArrow,
  IconVideo,
} from "@tabler/icons-react"

import {
  AdvertiserPageHeader,
  AdvertiserStatePanel,
} from "@/components/advertiser/advertiser-page-ui"
import { AdSizeSelector } from "@/components/ui/ad-size-selector"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ImageUpload } from "@/components/ui/image-upload"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { AdCategory, AdFormat, AdSizeType, Campaign } from "@/lib/types"
import { AdSize } from "@/lib/ad-sizes"

type CampaignSummary = Campaign & {
  geoTargetingType?: string
  activeAdsCount?: number
  adsCount?: number
}

type NewAdState = {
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

export default function CreateCampaignCreativePage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const campaignId = params.id
  const [campaign, setCampaign] = useState<CampaignSummary | null>(null)
  const [newAd, setNewAd] = useState<NewAdState>(emptyAd)
  const [selectedAdSize, setSelectedAdSize] = useState<AdSize | undefined>()
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (campaignId) fetchCampaign()
  }, [campaignId])

  const fetchCampaign = async () => {
    try {
      setIsLoading(true)
      setError("")
      const response = await fetch(`/api/advertiser/campaigns/${campaignId}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to load campaign")
      setCampaign(data.campaign)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load campaign"
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const readiness = useMemo(() => {
    const hasIdentity = Boolean(newAd.title.trim() && newAd.clickUrl.trim())
    const hasSize = Boolean(selectedAdSize)
    const hasAsset = newAd.format === "VIDEO" ? Boolean(newAd.videoUrl.trim()) : Boolean(newAd.imageUrl.trim())
    const count = [hasIdentity, hasSize, hasAsset].filter(Boolean).length
    return { hasIdentity, hasSize, hasAsset, percent: Math.round((count / 3) * 100) }
  }, [newAd, selectedAdSize])

  const handleCreate = async () => {
    try {
      if (!newAd.title.trim()) {
        toast.error("Creative title is required")
        return
      }
      if (!newAd.clickUrl.trim()) {
        toast.error("Click URL is required")
        return
      }
      if (!selectedAdSize) {
        toast.error("Select an ad size")
        return
      }
      if (newAd.format === "VIDEO" && !newAd.videoUrl.trim()) {
        toast.error("Video URL is required for video creatives")
        return
      }
      if (newAd.format !== "VIDEO" && !newAd.imageUrl.trim()) {
        toast.error("Upload an image asset before creating this creative")
        return
      }

      setIsCreating(true)
      const response = await fetch("/api/advertiser/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newAd,
          campaignId,
          imageUrl: newAd.imageUrl || undefined,
          videoUrl: newAd.videoUrl || undefined,
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to create creative")

      toast.success("Creative created")
      router.push(`/dashboard/advertiser/campaigns/${campaignId}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create creative")
    } finally {
      setIsCreating(false)
    }
  }

  if (isLoading) return <CreateCreativeSkeleton />

  if (error || !campaign) {
    return (
      <AdvertiserStatePanel
        title="Creative setup interrupted"
        description={error || "Campaign route is unavailable."}
        action={<Button onClick={fetchCampaign}>Retry</Button>}
      />
    )
  }

  return (
    <div className="space-y-6">
      <AdvertiserPageHeader
        eyebrow="Creative Setup"
        title="Create creative"
        description="Build a campaign-ready ad asset with format, size, destination, and upload validation."
        actions={
          <Button asChild variant="outline" className="h-11 rounded-md border-border">
            <Link href={`/dashboard/advertiser/campaigns/${campaign.id}`}>
              <IconArrowLeft className="size-4" stroke={1.75} />
              Back to campaign
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
            <div className="border-b border-border pb-5">
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Campaign route</p>
              <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-primary-text">{campaign.name}</h2>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {campaign.description || "This creative will be attached to the selected campaign route."}
                  </p>
                </div>
                <Badge variant="outline" className="w-fit rounded-md border-border bg-surface-secondary text-muted-foreground">
                  {campaign.status.toLowerCase().replaceAll("_", " ")}
                </Badge>
              </div>
            </div>

            <div className="mt-6 grid gap-5">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Creative format" required>
                  <Select
                    value={newAd.format}
                    onValueChange={(value) => {
                      setNewAd({ ...newAd, format: value as AdFormat, imageUrl: "", imagePublicId: "", videoUrl: "" })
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

                <FormField label="Click URL" required>
                  <Input
                    type="url"
                    value={newAd.clickUrl}
                    onChange={(event) => setNewAd({ ...newAd, clickUrl: event.target.value })}
                    placeholder="https://example.com/landing"
                    className="h-11 rounded-md border-border bg-surface-secondary"
                  />
                </FormField>
              </div>

              <FormField label="Creative title" required>
                <Input
                  value={newAd.title}
                  onChange={(event) => setNewAd({ ...newAd, title: event.target.value })}
                  placeholder="e.g. Monsoon offer leaderboard"
                  className="h-11 rounded-md border-border bg-surface-secondary"
                />
              </FormField>

              <FormField label="Description">
                <Textarea
                  value={newAd.description}
                  onChange={(event) => setNewAd({ ...newAd, description: event.target.value })}
                  placeholder="Optional internal notes for this creative"
                  className="min-h-24 rounded-md border-border bg-surface-secondary"
                />
              </FormField>
            </div>
          </Card>

          <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
            <div className="border-b border-border pb-5">
              <h2 className="text-xl font-semibold text-primary-text">Size and asset</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Choose a standard ad size, then provide the matching image or video payload.
              </p>
            </div>

            <div className="mt-6 space-y-6">
              <FormField label="Ad size" required>
                <AdSizeSelector
                  selectedSize={selectedAdSize}
                  showCustomSize={false}
                  onSizeSelect={(size) => {
                    setSelectedAdSize(size)
                    setNewAd({
                      ...newAd,
                      width: size.width,
                      height: size.height,
                      sizeType: size.name as AdSizeType,
                      category: size.category as unknown as AdCategory,
                      isResponsive: size.width === 0 && size.height === 0,
                    })
                  }}
                />
              </FormField>

              {newAd.format === "VIDEO" ? (
                <FormField label="Video URL" required>
                  <Input
                    type="url"
                    value={newAd.videoUrl}
                    onChange={(event) => setNewAd({ ...newAd, videoUrl: event.target.value })}
                    placeholder="https://cdn.example.com/video.mp4"
                    className="h-11 rounded-md border-border bg-surface-secondary"
                  />
                </FormField>
              ) : selectedAdSize ? (
                <FormField label="Image asset" required>
                  <ImageUpload
                    sizeType={selectedAdSize.name as AdSizeType}
                    onUploadSuccess={(url, publicId) => setNewAd({ ...newAd, imageUrl: url, imagePublicId: publicId })}
                    onUploadError={(error) => toast.error(error)}
                  />
                </FormField>
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-surface-secondary p-5 text-sm leading-6 text-muted-foreground">
                  Select an ad size before uploading an image asset.
                </div>
              )}

              <FormField label="Alt text">
                <Input
                  value={newAd.altText}
                  onChange={(event) => setNewAd({ ...newAd, altText: event.target.value })}
                  placeholder="Accessible description for image creatives"
                  className="h-11 rounded-md border-border bg-surface-secondary"
                />
              </FormField>
            </div>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Creative readiness</p>
            <h2 className="mt-2 text-lg font-semibold text-primary-text">{readiness.percent}% complete</h2>
            <div className="mt-5 space-y-3">
              <ReadinessRow complete={readiness.hasIdentity} label="Identity and destination" />
              <ReadinessRow complete={readiness.hasSize} label="Ad size selected" />
              <ReadinessRow complete={readiness.hasAsset} label="Creative payload ready" />
            </div>
          </Card>

          <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Preview summary</p>
            <div className="mt-5 overflow-hidden rounded-lg border border-border bg-surface-secondary">
              {newAd.imageUrl ? (
                <img src={newAd.imageUrl} alt={newAd.altText || newAd.title || "Creative preview"} className="aspect-video w-full object-cover" />
              ) : (
                <div className="grid aspect-video place-items-center">
                  <FormatIcon format={newAd.format} />
                </div>
              )}
            </div>
            <div className="mt-5 space-y-3">
              <SummaryTile label="Title" value={newAd.title || "Untitled creative"} />
              <SummaryTile label="Format" value={newAd.format.toLowerCase()} />
              <SummaryTile label="Size" value={selectedAdSize ? `${selectedAdSize.displayName} (${selectedAdSize.width || "responsive"}x${selectedAdSize.height || "responsive"})` : "Not selected"} />
              <SummaryTile label="Destination" value={newAd.clickUrl || "Not set"} />
            </div>
          </Card>

          <Button
            onClick={handleCreate}
            disabled={isCreating}
            className="h-11 w-full rounded-md bg-brand text-primary-foreground hover:bg-brand-hover"
          >
            {isCreating ? <IconRefresh className="size-4 animate-spin" stroke={1.75} /> : <IconCircleCheck className="size-4" stroke={1.75} />}
            {isCreating ? "Creating creative" : "Create creative"}
          </Button>
        </aside>
      </div>
    </div>
  )
}

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-primary-text">
        {label}
        {required ? <span className="text-danger"> *</span> : null}
      </Label>
      {children}
    </div>
  )
}

function ReadinessRow({ complete, label }: { complete: boolean; label: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface-secondary p-3">
      <span className="text-sm font-medium text-primary-text">{label}</span>
      <IconCircleCheck className={complete ? "size-5 text-success" : "size-5 text-muted-foreground"} stroke={1.75} />
    </div>
  )
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface-secondary p-3">
      <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-2 break-words text-sm font-semibold leading-6 text-primary-text">{value}</p>
    </div>
  )
}

function FormatIcon({ format }: { format: AdFormat }) {
  const Icon = format === "VIDEO" ? IconVideo : format === "NATIVE" ? IconFileText : format === "POPUP" ? IconExternalLink : IconPhoto
  return (
    <div className="grid size-14 place-items-center rounded-lg border border-border bg-surface">
      <Icon className="size-7 text-brand" stroke={1.75} />
    </div>
  )
}

function CreateCreativeSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <div className="h-80 animate-pulse rounded-xl bg-surface-secondary" />
          <div className="h-[520px] animate-pulse rounded-xl bg-surface-secondary" />
        </div>
        <div className="h-[520px] animate-pulse rounded-xl bg-surface-secondary" />
      </div>
    </div>
  )
}
