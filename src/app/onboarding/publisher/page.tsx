"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Loader, Spinner } from "@/components/ui/loader"
import { toast } from "sonner"

import { StepperShell } from "@/components/auth/stepper-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { LocationPermission } from "@/components/LocationPermission"
import { LocationSelector } from "@/components/LocationSelector"
import { CategorySelector } from "@/components/CategorySelector"

const regions = ["North America", "Europe", "Asia Pacific", "Latin America", "Middle East", "Africa", "Global"]

const trafficRanges = [
  { value: "1000", label: "Less than 1K monthly visitors" },
  { value: "10000", label: "1K - 10K monthly visitors" },
  { value: "50000", label: "10K - 50K monthly visitors" },
  { value: "100000", label: "50K - 100K monthly visitors" },
  { value: "500000", label: "100K - 500K monthly visitors" },
  { value: "1000000", label: "500K - 1M monthly visitors" },
  { value: "5000000", label: "1M+ monthly visitors" },
]

const shellSteps = [
  { title: "Website info", note: "Name, URL, description" },
  { title: "Business details", note: "Category, region, traffic" },
  { title: "Location", note: "Where you operate" },
]

const stepHeaders = [
  {
    eyebrow: "Step 01 — Website",
    title: "Tell us about your site.",
    description: "We'll match competing demand to your content and audience.",
  },
  {
    eyebrow: "Step 02 — Audience",
    title: "Help us understand your audience.",
    description: "Category, region, and traffic shape the demand you receive.",
  },
  {
    eyebrow: "Step 03 — Location",
    title: "Where do you operate?",
    description: "Optional location details that help with compliance and payouts.",
  },
]

const inputClass =
  "h-12 rounded-xl border-border/70 bg-background/40 px-4 text-sm shadow-none backdrop-blur transition-colors focus-visible:border-brand"

const EASE = [0.22, 1, 0.36, 1] as const
const STORAGE_KEY = "adnet:onboarding:publisher"

export default function PublisherOnboardingPage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [direction, setDirection] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    websiteUrl: "",
    websiteName: "",
    description: "",
    category: "",
    monthlyTraffic: "",
    region: "",
    primaryRegion: "",
    countryId: "",
    stateId: "",
    cityId: "",
    pincode: "",
  })
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null)
  const [loaded, setLoaded] = useState(false)

  const totalSteps = 3
  const isLastStep = currentStep === totalSteps

  const nextStep = () => {
    setDirection(1)
    if (currentStep < totalSteps) setCurrentStep((s) => s + 1)
  }
  const prevStep = () => {
    setError("")
    setDirection(-1)
    if (currentStep > 1) setCurrentStep((s) => s - 1)
  }

  const validateStep = () => {
    switch (currentStep) {
      case 1:
        return Boolean(formData.websiteName && formData.websiteUrl)
      case 2:
        return Boolean(formData.category && formData.primaryRegion && formData.monthlyTraffic)
      case 3:
        return true
      default:
        return false
    }
  }

  const submitOnboarding = async () => {
    setIsLoading(true)
    setError("")
    try {
      if (location) {
        await fetch("/api/user/location", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(location),
        })
      }

      const response = await fetch("/api/onboarding/publisher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Onboarding failed")

      await update({ isOnboarded: true })
      try { sessionStorage.removeItem(STORAGE_KEY) } catch {}
      toast.success("Publisher profile created successfully!")
      router.push("/dashboard")
    } catch (error: any) {
      setError(error.message || "An error occurred. Please try again.")
      toast.error(error.message || "Onboarding failed")
    } finally {
      setIsLoading(false)
    }
  }

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateStep()) {
      setError("Please complete the required fields marked with *.")
      return
    }
    if (!isLastStep) {
      nextStep()
      return
    }
    void submitOnboarding()
  }

  const handleInputChange = (field: string, value: string) => {
    setError("")
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  // Restore in-progress answers on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.formData) setFormData((prev) => ({ ...prev, ...parsed.formData }))
        if (parsed.currentStep) setCurrentStep(parsed.currentStep)
      }
    } catch {}
    setLoaded(true)
  }, [])

  // Persist answers as they change
  useEffect(() => {
    if (!loaded) return
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ formData, currentStep }))
    } catch {}
  }, [loaded, formData, currentStep])

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/auth/signin")
    else if (status === "authenticated" && session?.user?.role !== "PUBLISHER") router.replace("/dashboard")
  }, [status, session, router])

  if (status !== "authenticated" || session?.user?.role !== "PUBLISHER") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader label={null} />
      </div>
    )
  }

  const header = stepHeaders[currentStep - 1]

  return (
    <StepperShell
      kicker="Publisher setup"
      steps={shellSteps}
      current={currentStep - 1}
      onStepClick={(i) => {
        setDirection(-1)
        setCurrentStep(i + 1)
      }}
      footer={
        <p className="text-sm text-secondary-text">
          Welcome, <span className="font-medium text-primary-text">{session?.user?.name}</span>. Let&apos;s get your
          site earning.
        </p>
      }
    >
      <form onSubmit={onFormSubmit}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: direction > 0 ? 24 : -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -24 : 24 }}
            transition={{ duration: 0.32, ease: EASE }}
          >
            <div className="mb-8 space-y-3">
              <span className="eyebrow">{header.eyebrow}</span>
              <h1 className="font-display text-3xl font-medium leading-[1.04] tracking-tight text-balance text-primary-text sm:text-4xl">
                {header.title}
              </h1>
              <p className="text-base leading-7 text-secondary-text">{header.description}</p>
            </div>

            {error ? (
              <Alert variant="destructive" className="mb-6 rounded-xl">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            {currentStep === 1 ? (
              <div className="space-y-5">
                <LocationPermission
                  onLocationCaptured={(lat, lng) => setLocation({ latitude: lat, longitude: lng })}
                  showSkipOption
                />
                <div className="space-y-2">
                  <Label htmlFor="websiteName" className="text-sm font-medium text-primary-text">
                    Website name <span className="text-danger">*</span>
                  </Label>
                  <Input
                    id="websiteName"
                    placeholder="My Awesome Blog"
                    value={formData.websiteName}
                    onChange={(e) => handleInputChange("websiteName", e.target.value)}
                    required
                    disabled={isLoading}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="websiteUrl" className="text-sm font-medium text-primary-text">
                    Website URL <span className="text-danger">*</span>
                  </Label>
                  <Input
                    id="websiteUrl"
                    type="url"
                    placeholder="https://mywebsite.com"
                    value={formData.websiteUrl}
                    onChange={(e) => handleInputChange("websiteUrl", e.target.value)}
                    required
                    disabled={isLoading}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm font-medium text-primary-text">
                    Website description <span className="font-normal text-muted-text">(optional)</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your website content and target audience…"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    rows={4}
                    disabled={isLoading}
                    className="resize-none rounded-xl border-border/70 bg-background/40 text-sm shadow-none backdrop-blur transition-colors focus-visible:border-brand"
                  />
                </div>
              </div>
            ) : null}

            {currentStep === 2 ? (
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-primary-text">
                    Category <span className="text-danger">*</span>
                  </Label>
                  <CategorySelector
                    selectedCategories={formData.category ? [formData.category] : []}
                    onChange={(categories) => handleInputChange("category", categories[0] || "")}
                    multiple={false}
                    placeholder="Select your website category"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-primary-text">
                      Primary region <span className="text-danger">*</span>
                    </Label>
                    <Select
                      value={formData.primaryRegion}
                      onValueChange={(value) => handleInputChange("primaryRegion", value)}
                      required
                      disabled={isLoading}
                    >
                      <SelectTrigger className="h-12 rounded-xl border-border/70 bg-background/40 text-sm backdrop-blur">
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent>
                        {regions.map((region) => (
                          <SelectItem key={region} value={region}>{region}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-primary-text">
                      Monthly traffic <span className="text-danger">*</span>
                    </Label>
                    <Select
                      value={formData.monthlyTraffic}
                      onValueChange={(value) => handleInputChange("monthlyTraffic", value)}
                      required
                      disabled={isLoading}
                    >
                      <SelectTrigger className="h-12 rounded-xl border-border/70 bg-background/40 text-sm backdrop-blur">
                        <SelectValue placeholder="Select traffic range" />
                      </SelectTrigger>
                      <SelectContent>
                        {trafficRanges.map((range) => (
                          <SelectItem key={range.value} value={range.value}>{range.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            ) : null}

            {currentStep === 3 ? (
              <div className="space-y-5">
                <LocationSelector
                  value={{
                    countryId: formData.countryId,
                    stateId: formData.stateId,
                    cityId: formData.cityId,
                    pincode: formData.pincode,
                  }}
                  onChange={(loc) =>
                    setFormData((prev) => ({
                      ...prev,
                      countryId: loc.countryId || "",
                      stateId: loc.stateId || "",
                      cityId: loc.cityId || "",
                      pincode: loc.pincode || "",
                    }))
                  }
                  disabled={isLoading}
                />
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="mt-9 flex items-center justify-between gap-4 border-t border-border/70 pt-6">
          <Button
            type="button"
            variant="ghost"
            onClick={prevStep}
            disabled={currentStep === 1 || isLoading}
            className="h-12 rounded-full px-5 text-sm font-medium text-secondary-text hover:text-primary-text disabled:opacity-0"
          >
            <ChevronLeft className="size-4" />
            Back
          </Button>

          <Button
            type="submit"
            disabled={isLoading}
            className="h-12 rounded-full bg-brand px-7 text-base font-semibold text-primary-foreground shadow-[0_14px_34px_-16px_var(--brand-glow)] transition-all hover:bg-brand-hover hover:-translate-y-0.5"
          >
            {isLoading ? (
              <>
                <Spinner size="sm" />
                Setting up…
              </>
            ) : isLastStep ? (
              "Complete setup"
            ) : (
              <>
                Continue
                <ChevronRight className="size-5" />
              </>
            )}
          </Button>
        </div>
      </form>
    </StepperShell>
  )
}
