"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { format } from "date-fns"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  IconArrowLeft,
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconChevronRight,
  IconCircleCheck,
  IconCreditCard,
  IconFilterPin,
  IconGlobe,
  IconMapPin,
  IconPhoto,
  IconRefresh,
  IconSearch,
  IconTargetArrow,
  IconWallet,
  IconX,
} from "@tabler/icons-react"

import {
  AdvertiserPageHeader,
  AdvertiserStatePanel,
  pageTransition,
} from "@/components/advertiser/advertiser-page-ui"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { AdFormat, PricingModel } from "@/lib/types"
import { cn } from "@/lib/utils"

type CategoryOption = {
  id: string
  name: string
  slug: string
  description?: string
}

type CountryOption = {
  id: string
  name: string
  code: string
}

type StateOption = {
  id: string
  name: string
  code: string
  country: CountryOption
}

type CityOption = {
  id: string
  name: string
  pincode?: string
  state: {
    id: string
    name: string
    country: CountryOption
  }
}

type PostalCodeOption = {
  id: string
  pincode: string
  officeName: string
  district: string
  state: {
    id: string
    name: string
    country: CountryOption
  }
  city?: {
    id: string
    name: string
  }
}

type CampaignFormData = {
  name: string
  description: string
  adFormat: AdFormat
  budget: number
  dailyBudget: number
  pricingModel: PricingModel
  bidAmount: number
  frequencyCap: number
  frequencyPeriod: "DAILY" | "WEEKLY" | "CAMPAIGN"
  targetCategories: string[]
  geoTargetingType: "GLOBAL" | "COUNTRY" | "STATE" | "CITY" | "PINCODE"
  targetCountries: string[]
  targetStates: string[]
  targetCities: string[]
  targetPincodes: string[]
  startDate: Date
  endDate?: Date
}

const steps = [
  { id: 1, title: "Campaign", description: "Name, offer, and creative format", icon: IconTargetArrow },
  { id: 2, title: "Budget", description: "Spend, bid, and frequency controls", icon: IconWallet },
  { id: 3, title: "Audience", description: "Categories and real location data", icon: IconFilterPin },
  { id: 4, title: "Schedule", description: "Dates and final review", icon: IconCalendar },
]

const initialFormData: CampaignFormData = {
  name: "",
  description: "",
  adFormat: "BANNER",
  budget: 1000,
  dailyBudget: 50,
  pricingModel: "CPC",
  bidAmount: 0.5,
  frequencyCap: 5,
  frequencyPeriod: "DAILY",
  targetCategories: [],
  geoTargetingType: "GLOBAL",
  targetCountries: [],
  targetStates: [],
  targetCities: [],
  targetPincodes: [],
  startDate: new Date(),
}

export default function CreateCampaignPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isBootLoading, setIsBootLoading] = useState(true)
  const [bootError, setBootError] = useState("")
  const [formData, setFormData] = useState<CampaignFormData>(initialFormData)

  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [countries, setCountries] = useState<CountryOption[]>([])
  const [states, setStates] = useState<StateOption[]>([])
  const [cities, setCities] = useState<CityOption[]>([])
  const [postalCodes, setPostalCodes] = useState<PostalCodeOption[]>([])
  const [selectedCountry, setSelectedCountry] = useState("")
  const [selectedState, setSelectedState] = useState("")
  const [pincodeSearch, setPincodeSearch] = useState("")
  const [loadingLocations, setLoadingLocations] = useState({
    states: false,
    cities: false,
    pincodes: false,
  })

  useEffect(() => {
    fetchBootData()
  }, [])

  useEffect(() => {
    if (selectedCountry) fetchStates(selectedCountry)
    else {
      setStates([])
      setSelectedState("")
    }
  }, [selectedCountry])

  useEffect(() => {
    if (selectedState) fetchCities(selectedState)
    else setCities([])
  }, [selectedState])

  useEffect(() => {
    const search = pincodeSearch.trim()
    if (search.length < 3) {
      setPostalCodes([])
      return
    }

    const timeout = window.setTimeout(() => {
      fetchPincodes(search)
    }, 250)

    return () => window.clearTimeout(timeout)
  }, [pincodeSearch, selectedState])

  const locationNameMap = useMemo(() => {
    return {
      countries: new Map(countries.map((country) => [country.id, country.name])),
      states: new Map(states.map((state) => [state.id, state.name])),
      cities: new Map(cities.map((city) => [city.id, city.name])),
    }
  }, [cities, countries, states])

  const selectedCategoryNames = useMemo(
    () => categories.filter((category) => formData.targetCategories.includes(category.id)).map((category) => category.name),
    [categories, formData.targetCategories]
  )

  const geoLabels = useMemo(
    () => buildRegionLabels(formData, locationNameMap),
    [formData, locationNameMap]
  )

  const estimatedDuration = Math.ceil(formData.budget / Math.max(formData.dailyBudget, 1))
  const budgetPacing = formData.dailyBudget > 0 ? Math.min(100, Math.round((formData.dailyBudget / formData.budget) * 100)) : 0

  const fetchBootData = async () => {
    try {
      setIsBootLoading(true)
      setBootError("")
      const [categoryResponse, countryResponse] = await Promise.all([
        fetch("/api/categories?limit=100"),
        fetch("/api/locations/countries?limit=250"),
      ])
      const [categoryData, countryData] = await Promise.all([
        categoryResponse.json(),
        countryResponse.json(),
      ])

      if (!categoryResponse.ok) throw new Error(categoryData.error || "Failed to load categories")
      if (!countryResponse.ok) throw new Error(countryData.error || "Failed to load countries")

      setCategories(categoryData.categories || [])
      setCountries(countryData.countries || [])
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to prepare campaign setup"
      setBootError(message)
      toast.error(message)
    } finally {
      setIsBootLoading(false)
    }
  }

  const fetchStates = async (countryId: string) => {
    try {
      setLoadingLocations((current) => ({ ...current, states: true }))
      const response = await fetch(`/api/locations/states?countryId=${countryId}&limit=100`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Failed to load states")
      setStates(data.states || [])
      setSelectedState("")
      setCities([])
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load states")
    } finally {
      setLoadingLocations((current) => ({ ...current, states: false }))
    }
  }

  const fetchCities = async (stateId: string) => {
    try {
      setLoadingLocations((current) => ({ ...current, cities: true }))
      const response = await fetch(`/api/locations/cities?stateId=${stateId}&limit=500`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Failed to load cities")
      setCities(data.cities || [])
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load cities")
    } finally {
      setLoadingLocations((current) => ({ ...current, cities: false }))
    }
  }

  const fetchPincodes = async (search: string) => {
    try {
      setLoadingLocations((current) => ({ ...current, pincodes: true }))
      const params = new URLSearchParams({ search, limit: "30" })
      if (selectedState) params.set("stateId", selectedState)
      const response = await fetch(`/api/locations/pincodes?${params.toString()}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Failed to load pincodes")
      setPostalCodes(data.postalCodes || [])
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load pincodes")
    } finally {
      setLoadingLocations((current) => ({ ...current, pincodes: false }))
    }
  }

  const updateForm = <K extends keyof CampaignFormData>(field: K, value: CampaignFormData[K]) => {
    setFormData((current) => ({ ...current, [field]: value }))
  }

  const validateStep = (step: number) => {
    if (step === 1) {
      if (!formData.name.trim()) return failValidation("Campaign name is required")
      return true
    }

    if (step === 2) {
      if (formData.budget <= 0 || formData.dailyBudget <= 0 || formData.bidAmount <= 0) {
        return failValidation("Budget, daily budget, and bid amount must be greater than zero")
      }
      if (formData.dailyBudget > formData.budget) return failValidation("Daily budget cannot exceed total budget")
      if (formData.frequencyCap < 1 || formData.frequencyCap > 50) return failValidation("Frequency cap must be between 1 and 50")
      return true
    }

    if (step === 3) {
      if (formData.targetCategories.length === 0) return failValidation("Select at least one category")
      if (formData.geoTargetingType === "COUNTRY" && formData.targetCountries.length === 0) return failValidation("Select at least one country")
      if (formData.geoTargetingType === "STATE" && formData.targetStates.length === 0) return failValidation("Select at least one state")
      if (formData.geoTargetingType === "CITY" && formData.targetCities.length === 0) return failValidation("Select at least one city")
      if (formData.geoTargetingType === "PINCODE" && formData.targetPincodes.length === 0) return failValidation("Select at least one pincode")
      return true
    }

    if (step === 4) {
      if (!formData.startDate) return failValidation("Start date is required")
      if (formData.endDate && formData.endDate <= formData.startDate) return failValidation("End date must be after start date")
      return true
    }

    return true
  }

  const failValidation = (message: string) => {
    toast.error(message)
    return false
  }

  const handleNext = () => {
    if (validateStep(currentStep)) setCurrentStep((current) => Math.min(current + 1, steps.length))
  }

  const handlePrevious = () => {
    setCurrentStep((current) => Math.max(current - 1, 1))
  }

  const handleSubmit = async () => {
    if (!steps.every((step) => validateStep(step.id))) return

    try {
      setIsSubmitting(true)
      const targetRegions = geoLabels.length ? geoLabels : ["Global"]
      const response = await fetch("/api/advertiser/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          budget: formData.budget,
          dailyBudget: formData.dailyBudget,
          pricingModel: formData.pricingModel,
          bidAmount: formData.bidAmount,
          targetRegions,
          targetCategories: formData.targetCategories,
          startDate: formData.startDate.toISOString(),
          endDate: formData.endDate?.toISOString(),
          frequencyCap: formData.frequencyCap,
          frequencyPeriod: formData.frequencyPeriod,
          geoTargetingType: formData.geoTargetingType,
          targetCountries: formData.targetCountries,
          targetStates: formData.targetStates,
          targetCities: formData.targetCities,
          targetPincodes: formData.targetPincodes,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        if (data.error === "INSUFFICIENT_BALANCE") {
          toast.error(`Insufficient balance. Add ${formatCurrency(data.shortfall || 0)} more to create this campaign.`, {
            action: {
              label: "Add funds",
              onClick: () => router.push("/dashboard/advertiser/billing"),
            },
          })
          return
        }

        throw new Error(data.message || "Failed to create campaign")
      }

      toast.success("Campaign created and sent for approval")
      router.push("/dashboard/advertiser/campaigns")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create campaign")
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleCategory = (categoryId: string) => {
    updateForm(
      "targetCategories",
      formData.targetCategories.includes(categoryId)
        ? formData.targetCategories.filter((id) => id !== categoryId)
        : [...formData.targetCategories, categoryId]
    )
  }

  const setGeoType = (type: CampaignFormData["geoTargetingType"]) => {
    setFormData((current) => ({
      ...current,
      geoTargetingType: type,
      targetCountries: type === "GLOBAL" ? [] : current.targetCountries,
      targetStates: ["GLOBAL", "COUNTRY"].includes(type) ? [] : current.targetStates,
      targetCities: ["GLOBAL", "COUNTRY", "STATE"].includes(type) ? [] : current.targetCities,
      targetPincodes: type === "PINCODE" ? current.targetPincodes : [],
    }))
  }

  const addUnique = (field: "targetCountries" | "targetStates" | "targetCities" | "targetPincodes", id: string) => {
    if (!id || formData[field].includes(id)) return
    updateForm(field, [...formData[field], id] as CampaignFormData[typeof field])
  }

  const removeValue = (field: "targetCountries" | "targetStates" | "targetCities" | "targetPincodes", id: string) => {
    updateForm(field, formData[field].filter((item) => item !== id) as CampaignFormData[typeof field])
  }

  if (isBootLoading) return <CreateCampaignSkeleton />

  if (bootError) {
    return (
      <AdvertiserStatePanel
        title="Campaign setup interrupted"
        description={bootError}
        action={<Button onClick={fetchBootData}>Retry</Button>}
      />
    )
  }

  return (
    <div className="space-y-6">
      <AdvertiserPageHeader
        eyebrow="Campaign Setup"
        title="Create campaign"
        description="Build a demand route using verified categories, seeded location data, and precise pincode targeting."
        actions={
          <Button asChild variant="outline" className="h-11 rounded-md border-border">
            <Link href="/dashboard/advertiser/campaigns">
              <IconArrowLeft className="size-4" stroke={1.75} />
              Back to campaigns
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)_340px]">
        <StepRail currentStep={currentStep} setCurrentStep={setCurrentStep} />

        <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
          <div className="border-b border-border pb-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Step {currentStep} of {steps.length}</p>
            <h2 className="mt-2 text-xl font-semibold text-primary-text">{steps[currentStep - 1].title}</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{steps[currentStep - 1].description}</p>
          </div>

          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={pageTransition}
            className="mt-6"
          >
            {currentStep === 1 ? (
              <CampaignBasics formData={formData} updateForm={updateForm} />
            ) : currentStep === 2 ? (
              <BudgetControls formData={formData} updateForm={updateForm} estimatedDuration={estimatedDuration} budgetPacing={budgetPacing} />
            ) : currentStep === 3 ? (
              <AudienceControls
                categories={categories}
                formData={formData}
                selectedCountry={selectedCountry}
                selectedState={selectedState}
                countries={countries}
                states={states}
                cities={cities}
                postalCodes={dedupePostalCodes(postalCodes)}
                pincodeSearch={pincodeSearch}
                loadingLocations={loadingLocations}
                toggleCategory={toggleCategory}
                setGeoType={setGeoType}
                setSelectedCountry={setSelectedCountry}
                setSelectedState={setSelectedState}
                setPincodeSearch={setPincodeSearch}
                addUnique={addUnique}
                removeValue={removeValue}
                locationNameMap={locationNameMap}
              />
            ) : (
              <ScheduleAndReview
                formData={formData}
                updateForm={updateForm}
                selectedCategoryNames={selectedCategoryNames}
                geoLabels={geoLabels}
                estimatedDuration={estimatedDuration}
              />
            )}
          </motion.div>

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="outline" className="h-11 rounded-md border-border" onClick={handlePrevious} disabled={currentStep === 1}>
              <IconArrowLeft className="size-4" stroke={1.75} />
              Previous
            </Button>
            {currentStep < steps.length ? (
              <Button className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover" onClick={handleNext}>
                Continue
                <IconArrowRight className="size-4" stroke={1.75} />
              </Button>
            ) : (
              <Button className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? <IconRefresh className="size-4 animate-spin" stroke={1.75} /> : <IconCircleCheck className="size-4" stroke={1.75} />}
                {isSubmitting ? "Creating" : "Create campaign"}
              </Button>
            )}
          </div>
        </Card>

        <ReviewPanel
          formData={formData}
          selectedCategoryNames={selectedCategoryNames}
          geoLabels={geoLabels}
          estimatedDuration={estimatedDuration}
          budgetPacing={budgetPacing}
        />
      </div>
    </div>
  )
}

function StepRail({ currentStep, setCurrentStep }: { currentStep: number; setCurrentStep: (step: number) => void }) {
  return (
    <Card className="h-fit rounded-xl border-border bg-surface p-4 shadow-none">
      <p className="px-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">Build flow</p>
      <div className="mt-4 space-y-2">
        {steps.map((step) => {
          const Icon = step.icon
          const active = currentStep === step.id
          const complete = currentStep > step.id
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setCurrentStep(step.id)}
              className={cn(
                "flex min-h-16 w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                active ? "border-brand bg-brand/10" : "border-border bg-surface-secondary hover:border-brand/40"
              )}
            >
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-md border bg-surface", active || complete ? "border-brand/30 text-brand" : "border-border text-muted-foreground")}>
                {complete ? <IconCheck className="size-5" stroke={1.75} /> : <Icon className="size-5" stroke={1.75} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-primary-text">{step.title}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">{step.description}</span>
              </span>
            </button>
          )
        })}
      </div>
    </Card>
  )
}

function CampaignBasics({
  formData,
  updateForm,
}: {
  formData: CampaignFormData
  updateForm: <K extends keyof CampaignFormData>(field: K, value: CampaignFormData[K]) => void
}) {
  const formats: { value: AdFormat; label: string; description: string; icon: typeof IconPhoto }[] = [
    { value: "BANNER", label: "Banner", description: "Display inventory and standard IAB units", icon: IconPhoto },
    { value: "VIDEO", label: "Video", description: "Motion creative for video placements", icon: IconPhoto },
    { value: "NATIVE", label: "Native", description: "Contextual in-feed creative", icon: IconPhoto },
    { value: "POPUP", label: "Popup", description: "Interruptive placement format", icon: IconPhoto },
  ]

  return (
    <div className="space-y-6">
      <FormField label="Campaign name" required>
        <Input
          value={formData.name}
          onChange={(event) => updateForm("name", event.target.value)}
          placeholder="e.g. Monsoon acquisition route"
          className="h-11 rounded-md border-border bg-surface-secondary"
        />
      </FormField>
      <FormField label="Description">
        <Textarea
          value={formData.description}
          onChange={(event) => updateForm("description", event.target.value)}
          placeholder="Campaign goal, audience intent, or placement notes"
          className="min-h-28 rounded-md border-border bg-surface-secondary"
        />
      </FormField>
      <div className="space-y-3">
        <Label className="text-sm font-medium text-primary-text">Primary creative format</Label>
        <RadioGroup value={formData.adFormat} onValueChange={(value) => updateForm("adFormat", value as AdFormat)} className="grid gap-3 md:grid-cols-2">
          {formats.map((formatOption) => {
            const Icon = formatOption.icon
            return (
              <label key={formatOption.value} htmlFor={formatOption.value} className="flex min-h-24 cursor-pointer items-start gap-3 rounded-lg border border-border bg-surface-secondary p-4 transition-colors hover:border-brand/50">
                <RadioGroupItem value={formatOption.value} id={formatOption.value} className="mt-1" />
                <span className="grid size-10 place-items-center rounded-md border border-border bg-surface">
                  <Icon className="size-5 text-brand" stroke={1.75} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-primary-text">{formatOption.label}</span>
                  <span className="mt-1 block text-sm leading-6 text-muted-foreground">{formatOption.description}</span>
                </span>
              </label>
            )
          })}
        </RadioGroup>
      </div>
    </div>
  )
}

function BudgetControls({
  formData,
  updateForm,
  estimatedDuration,
  budgetPacing,
}: {
  formData: CampaignFormData
  updateForm: <K extends keyof CampaignFormData>(field: K, value: CampaignFormData[K]) => void
  estimatedDuration: number
  budgetPacing: number
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Total budget" required>
          <Input
            type="number"
            min="1"
            step="1"
            value={formData.budget}
            onChange={(event) => updateForm("budget", Number.parseFloat(event.target.value) || 0)}
            className="h-11 rounded-md border-border bg-surface-secondary"
          />
        </FormField>
        <FormField label="Daily budget" required>
          <Input
            type="number"
            min="1"
            step="1"
            value={formData.dailyBudget}
            onChange={(event) => updateForm("dailyBudget", Number.parseFloat(event.target.value) || 0)}
            className="h-11 rounded-md border-border bg-surface-secondary"
          />
        </FormField>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium text-primary-text">Pricing model</Label>
        <RadioGroup value={formData.pricingModel} onValueChange={(value) => updateForm("pricingModel", value as PricingModel)} className="grid gap-3 md:grid-cols-2">
          {[
            { value: "CPC", title: "CPC", copy: "Pay per verified click" },
            { value: "CPM", title: "CPM", copy: "Pay per thousand impressions" },
            { value: "CPA", title: "CPA", copy: "Pay per conversion" },
          ].map((model) => (
            <label key={model.value} htmlFor={model.value} className="flex min-h-24 cursor-pointer gap-3 rounded-lg border border-border bg-surface-secondary p-4 hover:border-brand/50">
              <RadioGroupItem value={model.value} id={model.value} className="mt-1" />
              <span>
                <span className="block text-sm font-semibold text-primary-text">{model.title}</span>
                <span className="mt-1 block text-sm leading-6 text-muted-foreground">{model.copy}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Bid amount" required>
          <Input
            type="number"
            min="0.01"
            step="0.01"
            value={formData.bidAmount}
            onChange={(event) => updateForm("bidAmount", Number.parseFloat(event.target.value) || 0)}
            className="h-11 rounded-md border-border bg-surface-secondary"
          />
        </FormField>
        <FormField label="Frequency cap" required>
          <Input
            type="number"
            min="1"
            max="50"
            value={formData.frequencyCap}
            onChange={(event) => updateForm("frequencyCap", Number.parseInt(event.target.value, 10) || 1)}
            className="h-11 rounded-md border-border bg-surface-secondary"
          />
        </FormField>
      </div>

      <FormField label="Frequency period" required>
        <Select value={formData.frequencyPeriod} onValueChange={(value) => updateForm("frequencyPeriod", value as CampaignFormData["frequencyPeriod"])}>
          <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="DAILY">Daily</SelectItem>
            <SelectItem value="WEEKLY">Weekly</SelectItem>
            <SelectItem value="CAMPAIGN">Campaign duration</SelectItem>
          </SelectContent>
        </Select>
      </FormField>

      <div className="grid gap-4 rounded-lg border border-border bg-surface-secondary p-4 md:grid-cols-3">
        <SummaryTile label="Estimated duration" value={`${estimatedDuration} days`} />
        <SummaryTile label="Daily pacing" value={`${budgetPacing}%`} />
        <SummaryTile label="Bid model" value={formData.pricingModel} />
      </div>
    </div>
  )
}

function AudienceControls({
  categories,
  formData,
  selectedCountry,
  selectedState,
  countries,
  states,
  cities,
  postalCodes,
  pincodeSearch,
  loadingLocations,
  toggleCategory,
  setGeoType,
  setSelectedCountry,
  setSelectedState,
  setPincodeSearch,
  addUnique,
  removeValue,
  locationNameMap,
}: {
  categories: CategoryOption[]
  formData: CampaignFormData
  selectedCountry: string
  selectedState: string
  countries: CountryOption[]
  states: StateOption[]
  cities: CityOption[]
  postalCodes: PostalCodeOption[]
  pincodeSearch: string
  loadingLocations: { states: boolean; cities: boolean; pincodes: boolean }
  toggleCategory: (categoryId: string) => void
  setGeoType: (type: CampaignFormData["geoTargetingType"]) => void
  setSelectedCountry: (countryId: string) => void
  setSelectedState: (stateId: string) => void
  setPincodeSearch: (value: string) => void
  addUnique: (field: "targetCountries" | "targetStates" | "targetCities" | "targetPincodes", id: string) => void
  removeValue: (field: "targetCountries" | "targetStates" | "targetCities" | "targetPincodes", id: string) => void
  locationNameMap: {
    countries: Map<string, string>
    states: Map<string, string>
    cities: Map<string, string>
  }
}) {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div>
          <Label className="text-sm font-medium text-primary-text">Categories</Label>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">Loaded from the seeded category table.</p>
        </div>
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
      </div>

      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium text-primary-text">Geographic targeting</Label>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">Use country, state, city, and India pincode data from the seeded location tables.</p>
        </div>

        <RadioGroup value={formData.geoTargetingType} onValueChange={(value) => setGeoType(value as CampaignFormData["geoTargetingType"])} className="grid gap-3 md:grid-cols-4">
          {[
            { value: "GLOBAL", label: "Global" },
            { value: "COUNTRY", label: "Country" },
            { value: "STATE", label: "State" },
            { value: "CITY", label: "City" },
            { value: "PINCODE", label: "Pincode" },
          ].map((option) => (
            <label key={option.value} htmlFor={`geo-${option.value}`} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface-secondary px-3 hover:border-brand/40">
              <RadioGroupItem value={option.value} id={`geo-${option.value}`} />
              <span className="text-sm font-medium text-primary-text">{option.label}</span>
            </label>
          ))}
        </RadioGroup>

        {formData.geoTargetingType !== "GLOBAL" ? (
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="grid gap-3 md:grid-cols-3">
              <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.id} value={country.id}>{country.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {["STATE", "CITY", "PINCODE"].includes(formData.geoTargetingType) ? (
                <Select value={selectedState} onValueChange={setSelectedState} disabled={!selectedCountry || loadingLocations.states}>
                  <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary">
                    <SelectValue placeholder={loadingLocations.states ? "Loading states" : "Select state"} />
                  </SelectTrigger>
                  <SelectContent>
                    {states.map((state) => (
                      <SelectItem key={state.id} value={state.id}>{state.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}

              {formData.geoTargetingType === "CITY" ? (
                <Select value="" onValueChange={(cityId) => addUnique("targetCities", cityId)} disabled={!selectedState || loadingLocations.cities}>
                  <SelectTrigger className="h-11 rounded-md border-border bg-surface-secondary">
                    <SelectValue placeholder={loadingLocations.cities ? "Loading cities" : "Add city"} />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.filter((city) => !formData.targetCities.includes(city.id)).map((city) => (
                      <SelectItem key={city.id} value={city.id}>{city.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}

              {formData.geoTargetingType === "COUNTRY" ? (
                <Button className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover" disabled={!selectedCountry} onClick={() => addUnique("targetCountries", selectedCountry)}>
                  Add country
                </Button>
              ) : null}

              {formData.geoTargetingType === "STATE" ? (
                <Button className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover" disabled={!selectedState} onClick={() => addUnique("targetStates", selectedState)}>
                  Add state
                </Button>
              ) : null}
            </div>

            {formData.geoTargetingType === "PINCODE" ? (
              <div className="mt-4 space-y-3">
                <div className="relative">
                  <IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" stroke={1.75} />
                  <Input
                    value={pincodeSearch}
                    onChange={(event) => setPincodeSearch(event.target.value)}
                    placeholder="Search pincode, post office, district"
                    className="h-11 rounded-md border-border bg-surface-secondary pl-10"
                  />
                </div>
                <div className="grid max-h-72 gap-2 overflow-y-auto">
                  {loadingLocations.pincodes ? (
                    <div className="h-20 animate-pulse rounded-lg bg-surface-secondary" />
                  ) : postalCodes.length ? (
                    postalCodes.map((postalCode) => (
                      <button
                        type="button"
                        key={`${postalCode.pincode}-${postalCode.id}`}
                        onClick={() => addUnique("targetPincodes", postalCode.pincode)}
                        className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface-secondary p-3 text-left transition-colors hover:border-brand/40"
                      >
                        <span>
                          <span className="block text-sm font-semibold text-primary-text">{postalCode.pincode}</span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {postalCode.officeName}, {postalCode.district}, {postalCode.state.name}
                          </span>
                        </span>
                        <IconChevronRight className="size-4 text-muted-foreground" stroke={1.75} />
                      </button>
                    ))
                  ) : (
                    <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                      Type at least 3 characters to search the seeded pincode dataset.
                    </p>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-surface-secondary p-4">
            <div className="flex gap-3">
              <IconGlobe className="size-5 text-brand" stroke={1.75} />
              <p className="text-sm leading-6 text-muted-foreground">
                Global targeting keeps the campaign eligible for all available locations.
              </p>
            </div>
          </div>
        )}

        <SelectedGeoBadges formData={formData} locationNameMap={locationNameMap} removeValue={removeValue} />
      </div>
    </div>
  )
}

function SelectedGeoBadges({
  formData,
  locationNameMap,
  removeValue,
}: {
  formData: CampaignFormData
  locationNameMap: {
    countries: Map<string, string>
    states: Map<string, string>
    cities: Map<string, string>
  }
  removeValue: (field: "targetCountries" | "targetStates" | "targetCities" | "targetPincodes", id: string) => void
}) {
  const items =
    formData.geoTargetingType === "COUNTRY"
      ? formData.targetCountries.map((id) => ({ id, label: locationNameMap.countries.get(id) || id, field: "targetCountries" as const }))
      : formData.geoTargetingType === "STATE"
        ? formData.targetStates.map((id) => ({ id, label: locationNameMap.states.get(id) || id, field: "targetStates" as const }))
        : formData.geoTargetingType === "CITY"
          ? formData.targetCities.map((id) => ({ id, label: locationNameMap.cities.get(id) || id, field: "targetCities" as const }))
          : formData.geoTargetingType === "PINCODE"
            ? formData.targetPincodes.map((id) => ({ id, label: id, field: "targetPincodes" as const }))
            : []

  if (!items.length) return null

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Badge key={item.id} variant="outline" className="rounded-md border-border bg-surface-secondary text-primary-text">
          {item.label}
          <button type="button" onClick={() => removeValue(item.field, item.id)} className="ml-2 text-muted-foreground hover:text-danger" aria-label={`Remove ${item.label}`}>
            <IconX className="size-3" stroke={1.75} />
          </button>
        </Badge>
      ))}
    </div>
  )
}

function ScheduleAndReview({
  formData,
  updateForm,
  selectedCategoryNames,
  geoLabels,
  estimatedDuration,
}: {
  formData: CampaignFormData
  updateForm: <K extends keyof CampaignFormData>(field: K, value: CampaignFormData[K]) => void
  selectedCategoryNames: string[]
  geoLabels: string[]
  estimatedDuration: number
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Start date" required>
          <DatePicker date={formData.startDate} onSelect={(date) => date && updateForm("startDate", date)} />
        </FormField>
        <FormField label="End date">
          <DatePicker date={formData.endDate} onSelect={(date) => updateForm("endDate", date)} />
        </FormField>
      </div>

      <div className="rounded-lg border border-border bg-surface-secondary p-4">
        <p className="text-sm font-semibold text-primary-text">Campaign review</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <SummaryTile label="Campaign" value={formData.name || "Not named"} />
          <SummaryTile label="Budget" value={`${formatCurrency(formData.budget)} total`} />
          <SummaryTile label="Categories" value={selectedCategoryNames.length ? selectedCategoryNames.join(", ") : "None selected"} />
          <SummaryTile label="Regions" value={geoLabels.length ? geoLabels.join(", ") : "Global"} />
          <SummaryTile label="Schedule" value={formData.endDate ? `${format(formData.startDate, "MMM d")} - ${format(formData.endDate, "MMM d, yyyy")}` : `Starts ${format(formData.startDate, "MMM d, yyyy")}`} />
          <SummaryTile label="Estimated duration" value={`${estimatedDuration} days at daily budget`} />
        </div>
      </div>
    </div>
  )
}

function ReviewPanel({
  formData,
  selectedCategoryNames,
  geoLabels,
  estimatedDuration,
  budgetPacing,
}: {
  formData: CampaignFormData
  selectedCategoryNames: string[]
  geoLabels: string[]
  estimatedDuration: number
  budgetPacing: number
}) {
  return (
    <Card className="h-fit rounded-xl border-border bg-surface p-5 shadow-none">
      <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Live summary</p>
      <h2 className="mt-2 text-lg font-semibold text-primary-text">{formData.name || "Untitled campaign"}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {formData.description || "Campaign details will appear here as you build the route."}
      </p>

      <div className="mt-5 space-y-3">
        <SummaryTile label="Budget" value={formatCurrency(formData.budget)} />
        <SummaryTile label="Daily pacing" value={`${budgetPacing}% of total`} />
        <SummaryTile label="Estimated run" value={`${estimatedDuration} days`} />
        <SummaryTile label="Bid" value={`${formatCurrency(formData.bidAmount)} ${formData.pricingModel}`} />
        <SummaryTile label="Categories" value={selectedCategoryNames.length ? `${selectedCategoryNames.length} selected` : "Required"} />
        <SummaryTile label="Geo route" value={geoLabels.length ? `${geoLabels.length} target${geoLabels.length === 1 ? "" : "s"}` : "Global"} />
      </div>

      <div className="mt-5 rounded-lg border border-border bg-surface-secondary p-4">
        <div className="flex gap-3">
          <IconCreditCard className="size-5 text-brand" stroke={1.75} />
          <p className="text-sm leading-6 text-muted-foreground">
            Creating a campaign checks wallet balance and sends the route for approval.
          </p>
        </div>
      </div>
    </Card>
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
    <div className="rounded-lg border border-border bg-surface p-3">
      <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6 text-primary-text">{value}</p>
    </div>
  )
}

function CreateCampaignSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)_340px]">
        <div className="h-96 animate-pulse rounded-xl bg-surface-secondary" />
        <div className="h-[620px] animate-pulse rounded-xl bg-surface-secondary" />
        <div className="h-96 animate-pulse rounded-xl bg-surface-secondary" />
      </div>
    </div>
  )
}

function buildRegionLabels(
  formData: CampaignFormData,
  locationNameMap: {
    countries: Map<string, string>
    states: Map<string, string>
    cities: Map<string, string>
  }
) {
  if (formData.geoTargetingType === "GLOBAL") return ["Global"]
  if (formData.geoTargetingType === "COUNTRY") return formData.targetCountries.map((id) => locationNameMap.countries.get(id) || id)
  if (formData.geoTargetingType === "STATE") return formData.targetStates.map((id) => locationNameMap.states.get(id) || id)
  if (formData.geoTargetingType === "CITY") return formData.targetCities.map((id) => locationNameMap.cities.get(id) || id)
  return formData.targetPincodes
}

function dedupePostalCodes(postalCodes: PostalCodeOption[]) {
  const seen = new Set<string>()
  return postalCodes.filter((postalCode) => {
    if (seen.has(postalCode.pincode)) return false
    seen.add(postalCode.pincode)
    return true
  })
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0)
}
