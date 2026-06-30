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

const budgetRanges = [
  { value: "1000", label: "$500 – $1,000 / month" },
  { value: "5000", label: "$1,000 – $5,000 / month" },
  { value: "10000", label: "$5,000 – $10,000 / month" },
  { value: "25000", label: "$10,000 – $25,000 / month" },
  { value: "50000", label: "$25,000 – $50,000 / month" },
  { value: "100000", label: "$50,000+ / month" },
]

const shellSteps = [
  { title: "Company info", note: "Name, website, description" },
  { title: "Campaign details", note: "Industry, budget, location" },
]

const stepHeaders = [
  {
    eyebrow: "Step 01 — Company",
    title: "Tell us about your company.",
    description: "Accurate details help publishers understand your brand and place better-quality ads.",
  },
  {
    eyebrow: "Step 02 — Campaign",
    title: "Set your campaign basics.",
    description: "Your budget range helps us prioritize inventory. You can adjust everything later.",
  },
]

const tips: Record<number, { title: string; body: string }> = {
  1: { title: "Tip", body: "Accurate company details help publishers understand your brand and deliver better-quality ad placements." },
  2: { title: "Good to know", body: "Your budget range helps us prioritize inventory allocation. You can always adjust your budget later from the dashboard." },
}

const inputClass =
  "h-12 rounded-xl border-border/70 bg-background/40 px-4 text-sm shadow-none backdrop-blur transition-colors focus-visible:border-brand"

const EASE = [0.22, 1, 0.36, 1] as const
const STORAGE_KEY = "adnet:onboarding:advertiser"

export default function AdvertiserOnboardingPage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [direction, setDirection] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    companyName: "",
    website: "",
    description: "",
    industry: "",
    budget: "",
    monthlyBudget: "",
    countryId: "",
    stateId: "",
    cityId: "",
    pincode: "",
  })
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null)
  const [loaded, setLoaded] = useState(false)

  const totalSteps = 2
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
    if (currentStep === 1) return Boolean(formData.companyName)
    if (currentStep === 2) return Boolean(formData.monthlyBudget)
    return true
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
      const response = await fetch("/api/onboarding/advertiser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Onboarding failed")
      await update({ isOnboarded: true })
      try { sessionStorage.removeItem(STORAGE_KEY) } catch {}
      toast.success("Advertiser profile created successfully!")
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
    else if (status === "authenticated" && session?.user?.role !== "ADVERTISER") router.replace("/dashboard")
  }, [status, session, router])

  if (status !== "authenticated" || session?.user?.role !== "ADVERTISER") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader label={null} />
      </div>
    )
  }

  const header = stepHeaders[currentStep - 1]
  const tip = tips[currentStep]

  return (
    <StepperShell
      kicker="Advertiser setup"
      steps={shellSteps}
      current={currentStep - 1}
      onStepClick={(i) => {
        setDirection(-1)
        setCurrentStep(i + 1)
      }}
      footer={
        <div className="rounded-2xl border border-border/60 bg-background/30 p-4 backdrop-blur">
          <p className="eyebrow text-brand">{tip.title}</p>
          <p className="mt-2 text-sm leading-6 text-secondary-text">{tip.body}</p>
        </div>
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

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="companyName" className="text-sm font-medium text-primary-text">
                      Company name <span className="text-danger">*</span>
                    </Label>
                    <Input
                      id="companyName"
                      placeholder="Acme Corporation"
                      value={formData.companyName}
                      onChange={(e) => handleInputChange("companyName", e.target.value)}
                      required
                      disabled={isLoading}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website" className="text-sm font-medium text-primary-text">
                      Website <span className="font-normal text-muted-text">(optional)</span>
                    </Label>
                    <Input
                      id="website"
                      type="url"
                      placeholder="https://company.com"
                      value={formData.website}
                      onChange={(e) => handleInputChange("website", e.target.value)}
                      disabled={isLoading}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm font-medium text-primary-text">
                    Company description <span className="font-normal text-muted-text">(optional)</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your company, products, and target audience…"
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
                    Industry <span className="font-normal text-muted-text">(optional)</span>
                  </Label>
                  <CategorySelector
                    selectedCategories={formData.industry ? [formData.industry] : []}
                    onChange={(categories) => handleInputChange("industry", categories[0] || "")}
                    multiple={false}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-primary-text">
                    Monthly budget <span className="text-danger">*</span>
                  </Label>
                  <Select
                    value={formData.monthlyBudget}
                    onValueChange={(v) => handleInputChange("monthlyBudget", v)}
                    required
                    disabled={isLoading}
                  >
                    <SelectTrigger className="h-12 rounded-xl border-border/70 bg-background/40 text-sm backdrop-blur">
                      <SelectValue placeholder="Select your monthly budget range" />
                    </SelectTrigger>
                    <SelectContent>
                      {budgetRanges.map((r) => (
                        <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-primary-text">
                    Business location <span className="font-normal text-muted-text">(optional)</span>
                  </Label>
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
