"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { format } from "date-fns"
import {
  IconArrowLeft,
  IconCalendar,
  IconChartBar,
  IconCircleCheck,
  IconPlayerPause,
  IconPlayerPlay,
  IconRefresh,
  IconTargetArrow,
  IconWallet,
} from "@tabler/icons-react"
import { toast } from "sonner"

import {
  AdvertiserPageHeader,
  AdvertiserStatePanel,
} from "@/components/advertiser/advertiser-page-ui"
import { GeographicTargeting } from "@/components/advertiser/GeographicTargeting"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { PricingModel } from "@/lib/types"
import { cn } from "@/lib/utils"

type CategoryOption = {
  id: string
  name: string
  slug: string
  description?: string
}

type CampaignEditorData = {
  name: string
  description: string
  budget: number
  dailyBudget: number
  pricingModel: PricingModel
  bidAmount: number
  targetCategories: string[]
  targetRegions: string[]
  geoTargetingType: string
  targetCountries: string[]
  targetStates: string[]
  targetCities: string[]
  targetPincodes: string[]
  frequencyCap: number
  frequencyPeriod: "DAILY" | "WEEKLY" | "CAMPAIGN"
  startDate?: Date
  endDate?: Date
}

type CampaignRecord = CampaignEditorData & {
  id: string
  status: string
  spent?: number
  remainingBudget?: number
  impressions?: number
  clicks?: number
}

const initialFormData: CampaignEditorData = {
  name: "",
  description: "",
  budget: 0,
  dailyBudget: 0,
  pricingModel: "CPC",
  bidAmount: 0,
  targetCategories: [],
  targetRegions: ["Global"],
  geoTargetingType: "GLOBAL",
  targetCountries: [],
  targetStates: [],
  targetCities: [],
  targetPincodes: [],
  frequencyCap: 5,
  frequencyPeriod: "DAILY",
}

export default function EditCampaignPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const campaignId = params.id

  const [campaign, setCampaign] = useState<CampaignRecord | null>(null)
  const [formData, setFormData] = useState<CampaignEditorData>(initialFormData)
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchEditorData()
  }, [campaignId])

  const selectedCategoryNames = useMemo(
    () => categories.filter((category) => formData.targetCategories.includes(category.id)).map((category) => category.name),
    [categories, formData.targetCategories]
  )

  const budgetPacing = formData.budget > 0 && formData.dailyBudget > 0
    ? Math.min(100, Math.round((formData.dailyBudget / formData.budget) * 100))
    : 0

  const estimatedDuration = formData.dailyBudget > 0
    ? Math.ceil(formData.budget / formData.dailyBudget)
    : 0

  const fetchEditorData = async () => {
    try {
      setIsLoading(true)
      setError("")

      const [campaignResponse, categoryResponse] = await Promise.all([
        fetch(`/api/advertiser/campaigns/${campaignId}`),
        fetch("/api/categories?limit=100"),
      ])

      const [campaignData, categoryData] = await Promise.all([
        campaignResponse.json(),
        categoryResponse.json(),
      ])

      if (!campaignResponse.ok) {
        throw new Error(campaignData.message || "Failed to load campaign")
      }

      if (!categoryResponse.ok) {
        throw new Error(categoryData.error || "Failed to load categories")
      }

      const loadedCampaign = campaignData.campaign as CampaignRecord
      setCampaign(loadedCampaign)
      setCategories(categoryData.categories || [])
      setFormData({
        name: loadedCampaign.name || "",
        description: loadedCampaign.description || "",
        budget: loadedCampaign.budget || 0,
        dailyBudget: loadedCampaign.dailyBudget || 0,
        pricingModel: loadedCampaign.pricingModel || "CPC",
        bidAmount: loadedCampaign.bidAmount || 0,
        targetCategories: loadedCampaign.targetCategories || [],
        targetRegions: loadedCampaign.targetRegions?.length ? loadedCampaign.targetRegions : ["Global"],
        geoTargetingType: loadedCampaign.geoTargetingType || "GLOBAL",
        targetCountries: loadedCampaign.targetCountries || [],
        targetStates: loadedCampaign.targetStates || [],
        targetCities: loadedCampaign.targetCities || [],
        targetPincodes: loadedCampaign.targetPincodes || [],
        frequencyCap: loadedCampaign.frequencyCap || 5,
        frequencyPeriod: loadedCampaign.frequencyPeriod || "DAILY",
        startDate: loadedCampaign.startDate ? new Date(loadedCampaign.startDate) : undefined,
        endDate: loadedCampaign.endDate ? new Date(loadedCampaign.endDate) : undefined,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load campaign"
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const updateForm = <K extends keyof CampaignEditorData>(field: K, value: CampaignEditorData[K]) => {
    setFormData((current) => ({ ...current, [field]: value }))
  }

  const toggleCategory = (categoryId: string) => {
    updateForm(
      "targetCategories",
      formData.targetCategories.includes(categoryId)
        ? formData.targetCategories.filter((id) => id !== categoryId)
        : [...formData.targetCategories, categoryId]
    )
  }

  const validateForm = () => {
    if (!formData.name.trim()) return failValidation("Campaign name is required")
    if (formData.budget <= 0 || formData.dailyBudget <= 0 || formData.bidAmount <= 0) {
      return failValidation("Budget, daily budget, and bid amount must be greater than zero")
    }
    if (formData.dailyBudget > formData.budget) return failValidation("Daily budget cannot exceed total budget")
    if (formData.frequencyCap < 1 || formData.frequencyCap > 50) return failValidation("Frequency cap must be between 1 and 50")
    if (formData.targetCategories.length === 0) return failValidation("Select at least one category")
    if (formData.geoTargetingType === "COUNTRY" && formData.targetCountries.length === 0) return failValidation("Select at least one country")
    if (formData.geoTargetingType === "STATE" && formData.targetStates.length === 0) return failValidation("Select at least one state")
    if (formData.geoTargetingType === "CITY" && formData.targetCities.length === 0) return failValidation("Select at least one city")
    if (formData.geoTargetingType === "PINCODE" && formData.targetPincodes.length === 0) return failValidation("Select at least one pincode")
    if (formData.endDate && formData.startDate && formData.endDate <= formData.startDate) {
      return failValidation("End date must be after start date")
    }
    return true
  }

  const failValidation = (message: string) => {
    toast.error(message)
    return false
  }

  const handleSave = async () => {
    if (!validateForm()) return

    try {
      setIsSaving(true)
      const targetRegions = buildRegionFallback(formData)
      const response = await fetch(`/api/advertiser/campaigns/${campaignId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          targetRegions,
          startDate: formData.startDate?.toISOString(),
          endDate: formData.endDate ? formData.endDate.toISOString() : null,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Failed to update campaign")
      }

      toast.success("Campaign updated")
      router.push(`/dashboard/advertiser/campaigns/${campaignId}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update campaign")
    } finally {
      setIsSaving(false)
    }
  }

  const handleStatusChange = async (status: "ACTIVE" | "PAUSED") => {
    try {
      setIsUpdatingStatus(true)
      const response = await fetch(`/api/advertiser/campaigns/${campaignId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Failed to update campaign status")
      }

      toast.success(`Campaign ${status === "ACTIVE" ? "activated" : "paused"}`)
      fetchEditorData()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update campaign status")
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  if (isLoading) return <EditCampaignSkeleton />

  if (error || !campaign) {
    return (
      <AdvertiserStatePanel
        title="Campaign editor interrupted"
        description={error || "Campaign not found"}
        action={
          <div className="flex gap-3">
            <Button onClick={fetchEditorData}>Retry</Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/advertiser/campaigns">Back to campaigns</Link>
            </Button>
          </div>
        }
      />
    )
  }

  const canToggleStatus = ["ACTIVE", "PAUSED", "PENDING", "PENDING_APPROVAL"].includes(campaign.status)

  return (
    <div className="space-y-6">
      <AdvertiserPageHeader
        eyebrow="Campaign Editor"
        title="Edit campaign"
        description="Adjust the same campaign route, budget, frequency, targeting, and schedule settings used during setup."
        actions={
          <>
            <Button asChild variant="outline" className="h-11 rounded-md border-border">
              <Link href={`/dashboard/advertiser/campaigns/${campaignId}`}>
                <IconArrowLeft className="size-4" stroke={1.75} />
                View campaign
              </Link>
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover">
              {isSaving ? <IconRefresh className="size-4 animate-spin" stroke={1.75} /> : <IconCircleCheck className="size-4" stroke={1.75} />}
              Save changes
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
            <SectionHeader icon={IconTargetArrow} title="Campaign details" description="Name, description, and commercial model." />
            <div className="mt-6 grid gap-4">
              <FormField label="Campaign name" required>
                <Input value={formData.name} onChange={(event) => updateForm("name", event.target.value)} className="h-11 rounded-md border-border bg-surface-secondary" />
              </FormField>
              <FormField label="Description">
                <Textarea value={formData.description} onChange={(event) => updateForm("description", event.target.value)} rows={4} className="rounded-md border-border bg-surface-secondary" />
              </FormField>
            </div>
          </Card>

          <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
            <SectionHeader icon={IconWallet} title="Budget and frequency" description="Control spend, bid, and impression limits." />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <FormField label="Total budget" required>
                <Input type="number" min="1" value={formData.budget} onChange={(event) => updateForm("budget", Number.parseFloat(event.target.value) || 0)} className="h-11 rounded-md border-border bg-surface-secondary" />
              </FormField>
              <FormField label="Daily budget" required>
                <Input type="number" min="1" value={formData.dailyBudget} onChange={(event) => updateForm("dailyBudget", Number.parseFloat(event.target.value) || 0)} className="h-11 rounded-md border-border bg-surface-secondary" />
              </FormField>
              <FormField label="Pricing model" required>
                <Select value={formData.pricingModel} onValueChange={(value) => updateForm("pricingModel", value as PricingModel)}>
                  <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CPC">CPC</SelectItem>
                    <SelectItem value="CPM">CPM</SelectItem>
                    <SelectItem value="CPA">CPA</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Bid amount" required>
                <Input type="number" min="0.01" step="0.01" value={formData.bidAmount} onChange={(event) => updateForm("bidAmount", Number.parseFloat(event.target.value) || 0)} className="h-11 rounded-md border-border bg-surface-secondary" />
              </FormField>
              <FormField label="Frequency cap" required>
                <Input type="number" min="1" max="50" value={formData.frequencyCap} onChange={(event) => updateForm("frequencyCap", Number.parseInt(event.target.value, 10) || 1)} className="h-11 rounded-md border-border bg-surface-secondary" />
              </FormField>
              <FormField label="Frequency period" required>
                <Select value={formData.frequencyPeriod} onValueChange={(value) => updateForm("frequencyPeriod", value as CampaignEditorData["frequencyPeriod"])}>
                  <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DAILY">Daily</SelectItem>
                    <SelectItem value="WEEKLY">Weekly</SelectItem>
                    <SelectItem value="CAMPAIGN">Campaign duration</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
            </div>
          </Card>

          <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
            <SectionHeader icon={IconChartBar} title="Audience" description="Use live categories and seeded location targeting." />
            <div className="mt-6 space-y-6">
              <div className="grid gap-3 md:grid-cols-2">
                {categories.map((category) => {
                  const checked = formData.targetCategories.includes(category.id)
                  return (
                    <label key={category.id} className={cn("flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors", checked ? "border-brand bg-brand/10" : "border-border bg-surface-secondary hover:border-brand/40")}>
                      <Checkbox checked={checked} onCheckedChange={() => toggleCategory(category.id)} className="mt-1" />
                      <span>
                        <span className="block text-sm font-semibold text-primary-text">{category.name}</span>
                        {category.description ? <span className="mt-1 block text-sm leading-6 text-muted-foreground">{category.description}</span> : null}
                      </span>
                    </label>
                  )
                })}
              </div>

              <GeographicTargeting
                value={{
                  geoTargetingType: formData.geoTargetingType,
                  targetCountries: formData.targetCountries,
                  targetStates: formData.targetStates,
                  targetCities: formData.targetCities,
                  targetPincodes: formData.targetPincodes,
                }}
                onChange={(value) => setFormData((current) => ({ ...current, ...value }))}
              />
            </div>
          </Card>

          <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
            <SectionHeader icon={IconCalendar} title="Schedule" description="Keep or adjust campaign start and end dates." />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <FormField label="Start date">
                <DatePicker date={formData.startDate} onSelect={(date) => updateForm("startDate", date)} />
              </FormField>
              <FormField label="End date">
                <DatePicker date={formData.endDate} onSelect={(date) => updateForm("endDate", date)} />
              </FormField>
            </div>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="rounded-xl border-border bg-surface p-5 shadow-none">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Status</p>
                <h2 className="mt-2 text-lg font-semibold text-primary-text">{campaign.name}</h2>
              </div>
              <StatusBadge status={campaign.status} />
            </div>

            <div className="mt-5 grid gap-3">
              <SummaryTile label="Spent" value={formatCurrency(campaign.spent || 0)} />
              <SummaryTile label="Remaining" value={formatCurrency(campaign.remainingBudget || 0)} />
              <SummaryTile label="Daily pacing" value={`${budgetPacing}% of total`} />
              <SummaryTile label="Estimated run" value={estimatedDuration ? `${estimatedDuration} days` : "Not set"} />
              <SummaryTile label="Categories" value={selectedCategoryNames.length ? `${selectedCategoryNames.length} selected` : "Required"} />
              <SummaryTile label="Geo level" value={formData.geoTargetingType.toLowerCase()} />
            </div>

            <div className="mt-5 grid gap-3">
              {canToggleStatus && campaign.status !== "ACTIVE" ? (
                <Button onClick={() => handleStatusChange("ACTIVE")} disabled={isUpdatingStatus} className="h-11 rounded-md bg-success text-white hover:bg-success/90">
                  <IconPlayerPlay className="size-4" stroke={1.75} />
                  Activate
                </Button>
              ) : null}
              {campaign.status === "ACTIVE" ? (
                <Button onClick={() => handleStatusChange("PAUSED")} disabled={isUpdatingStatus} variant="outline" className="h-11 rounded-md border-border">
                  <IconPlayerPause className="size-4" stroke={1.75} />
                  Pause
                </Button>
              ) : null}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string; stroke?: number }>
  title: string
  description: string
}) {
  return (
    <div className="flex gap-4 border-b border-border pb-5">
      <div className="grid size-11 shrink-0 place-items-center rounded-md border border-border bg-surface-secondary">
        <Icon className="size-5 text-brand" stroke={1.75} />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-primary-text">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

function DatePicker({ date, onSelect }: { date?: Date; onSelect: (date?: Date) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="h-11 w-full justify-start rounded-md border-border bg-surface-secondary text-left font-normal">
          <IconCalendar className="mr-2 size-4 text-brand" stroke={1.75} />
          {date ? format(date, "PPP") : "Pick a date"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto rounded-xl border-border bg-surface p-0">
        <Calendar mode="single" selected={date} onSelect={onSelect} initialFocus />
      </PopoverContent>
    </Popover>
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

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface-secondary p-3">
      <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6 text-primary-text">{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const className =
    status === "ACTIVE"
      ? "border-success/30 bg-success/10 text-success"
      : status === "PAUSED"
        ? "border-warning/30 bg-warning/10 text-warning"
        : status === "REJECTED"
          ? "border-danger/30 bg-danger/10 text-danger"
          : "border-border bg-surface-secondary text-muted-foreground"

  return (
    <Badge variant="outline" className={cn("rounded-md capitalize", className)}>
      {status.replaceAll("_", " ").toLowerCase()}
    </Badge>
  )
}

function EditCampaignSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <div className="h-72 animate-pulse rounded-xl bg-surface-secondary" />
          <div className="h-80 animate-pulse rounded-xl bg-surface-secondary" />
          <div className="h-[520px] animate-pulse rounded-xl bg-surface-secondary" />
        </div>
        <div className="h-96 animate-pulse rounded-xl bg-surface-secondary" />
      </div>
    </div>
  )
}

function buildRegionFallback(formData: CampaignEditorData) {
  if (formData.geoTargetingType === "GLOBAL") return ["Global"]
  if (formData.geoTargetingType === "COUNTRY") return formData.targetCountries
  if (formData.geoTargetingType === "STATE") return formData.targetStates
  if (formData.geoTargetingType === "CITY") return formData.targetCities
  return formData.targetPincodes
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0)
}
