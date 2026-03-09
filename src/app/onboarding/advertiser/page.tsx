"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Building, DollarSign, Target, ChevronRight, ChevronLeft, Zap, CheckCircle } from "lucide-react"
import { toast } from "sonner"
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

const steps = [
  { id: 1, label: "Company Info", icon: Building, desc: "Name, website, and description" },
  { id: 2, label: "Campaign Details", icon: Target, desc: "Industry, budget, and location" },
]

const tips: Record<number, { title: string; body: string }> = {
  1: { title: "Tip", body: "Accurate company details help publishers understand your brand and deliver better-quality ad placements." },
  2: { title: "Good to know", body: "Your budget range helps us prioritize inventory allocation. You can always adjust your budget later from the dashboard." },
}

export default function AdvertiserOnboardingPage() {
  const { data: session, update } = useSession()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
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

  const totalSteps = 2

  const nextStep = () => { if (currentStep < totalSteps) setCurrentStep(s => s + 1) }
  const prevStep = () => { if (currentStep > 1) setCurrentStep(s => s - 1) }

  const validateStep = () => {
    if (currentStep === 1) return !!(formData.companyName)
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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
      toast.success("Advertiser profile created successfully!")
      router.push("/dashboard")
    } catch (error: any) {
      setError(error.message || "An error occurred. Please try again.")
      toast.error(error.message || "Onboarding failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) =>
    setFormData(prev => ({ ...prev, [field]: value }))

  if (!session) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  )

  if (session?.user?.role !== "ADVERTISER") {
    router.push("/dashboard")
    return null
  }

  const tip = tips[currentStep]

  return (
    <div className="min-h-screen flex">

      {/* ── Left sidebar ──────────────────────────────────────────── */}
      <div
        className="hidden lg:flex lg:w-[30%] xl:w-[28%] relative overflow-hidden flex-col justify-between p-10"
        style={{ background: "linear-gradient(145deg, #312e81 0%, #4f46e5 40%, #7c3aed 100%)" }}
      >
        <div className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "radial-gradient(white 1.5px, transparent 1.5px)", backgroundSize: "26px 26px" }} />
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl opacity-15"
          style={{ background: "rgba(167,139,250,0.7)", transform: "translate(40%, -40%)" }} />
        <div className="absolute bottom-0 left-0 w-60 h-60 rounded-full blur-3xl opacity-10"
          style={{ background: "rgba(99,102,241,0.9)", transform: "translate(-40%, 40%)" }} />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 border border-white/20">
            <Zap className="h-5 w-5 text-white fill-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">AdNet</span>
        </div>

        {/* Step list */}
        <div className="relative z-10">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-white/50 mb-2">Advertiser Setup</p>
          <h2 className="text-2xl font-bold text-white mb-8 leading-snug">
            Let's set up<br />your advertiser<br />profile.
          </h2>

          <div className="space-y-1">
            {steps.map((step) => {
              const done = step.id < currentStep
              const active = step.id === currentStep
              return (
                <div key={step.id}
                  className="flex items-start gap-4 py-3 px-3 rounded-xl transition-all duration-150"
                  style={{ background: active ? "rgba(255,255,255,0.1)" : "transparent" }}>
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full mt-0.5 text-xs font-bold transition-all"
                    style={{
                      background: done ? "rgba(255,255,255,0.9)" : active ? "white" : "rgba(255,255,255,0.15)",
                      color: done || active ? "#4f46e5" : "rgba(255,255,255,0.5)",
                    }}
                  >
                    {done ? <CheckCircle className="h-4 w-4" /> : step.id}
                  </div>
                  <div>
                    <div className="text-sm font-semibold leading-tight"
                      style={{ color: active ? "white" : done ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.4)" }}>
                      {step.label}
                    </div>
                    <div className="text-xs mt-0.5"
                      style={{ color: active ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.3)" }}>
                      {step.desc}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Tip card */}
        <div className="relative z-10 rounded-2xl p-4 border border-white/15"
          style={{ background: "rgba(255,255,255,0.07)" }}>
          <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-1">{tip.title}</p>
          <p className="text-sm text-white/70 leading-relaxed">{tip.body}</p>
        </div>
      </div>

      {/* ── Right content ─────────────────────────────────────────── */}
      <div className="flex-1 relative flex items-center justify-center overflow-y-auto">
        <div className="absolute inset-0 bg-background" />
        <div className="absolute inset-0"
          style={{ backgroundImage: "radial-gradient(circle at 10% 10%, rgba(99,102,241,0.05) 0%, transparent 50%), radial-gradient(circle at 90% 90%, rgba(124,58,237,0.04) 0%, transparent 50%)" }} />
        <div className="absolute inset-0 opacity-[0.022]"
          style={{ backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

        <div className="relative z-10 w-full max-w-2xl px-8 py-12">

          {/* Mobile step progress */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            {steps.map(s => (
              <div key={s.id} className="h-1.5 flex-1 rounded-full transition-all duration-300"
                style={{ background: s.id <= currentStep ? "#6366f1" : "var(--border)" }} />
            ))}
          </div>

          {/* Step header */}
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary mb-2">
              Step {currentStep} of {totalSteps}
            </p>
            <h1 className="text-3xl font-bold text-foreground mb-1.5"
              style={{ fontFamily: "var(--font-display, var(--font-sans))" }}>
              {steps[currentStep - 1].label}
            </h1>
            <p className="text-muted-foreground">{steps[currentStep - 1].desc}</p>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-6 rounded-xl">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Location permission on step 1 */}
          {currentStep === 1 && (
            <div className="mb-6">
              <LocationPermission
                onLocationCaptured={(lat, lng) => setLocation({ latitude: lat, longitude: lng })}
                showSkipOption={true}
              />
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.form
              key={currentStep}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              onSubmit={handleSubmit}
            >
              {/* ── Step 1: Company Info ── */}
              {currentStep === 1 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <Label htmlFor="companyName" className="text-sm font-semibold text-foreground mb-2 block">
                        Company Name <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="companyName" placeholder="Acme Corporation"
                        value={formData.companyName}
                        onChange={(e) => handleInputChange("companyName", e.target.value)}
                        required disabled={isLoading}
                        className="h-12 rounded-xl text-sm bg-muted/20 border-border/80 focus-visible:border-primary focus-visible:ring-primary/20 transition-colors"
                      />
                    </div>
                    <div>
                      <Label htmlFor="website" className="text-sm font-semibold text-foreground mb-2 block">
                        Company Website <span className="text-muted-foreground font-normal">(optional)</span>
                      </Label>
                      <Input
                        id="website" type="url" placeholder="https://company.com"
                        value={formData.website}
                        onChange={(e) => handleInputChange("website", e.target.value)}
                        disabled={isLoading}
                        className="h-12 rounded-xl text-sm bg-muted/20 border-border/80 focus-visible:border-primary focus-visible:ring-primary/20 transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description" className="text-sm font-semibold text-foreground mb-2 block">
                      Company Description <span className="text-muted-foreground font-normal">(optional)</span>
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your company, products, and target audience..."
                      value={formData.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                      rows={4} disabled={isLoading}
                      className="rounded-xl text-sm bg-muted/20 border-border/80 resize-none focus-visible:border-primary focus-visible:ring-primary/20 transition-colors"
                    />
                  </div>
                </div>
              )}

              {/* ── Step 2: Campaign Details ── */}
              {currentStep === 2 && (
                <div className="space-y-5">
                  <div>
                    <Label className="text-sm font-semibold text-foreground mb-2 block">
                      Industry <span className="text-muted-foreground font-normal">(optional)</span>
                    </Label>
                    <CategorySelector
                      selectedCategories={formData.industry ? [formData.industry] : []}
                      onChange={(categories) => handleInputChange("industry", categories[0] || "")}
                      multiple={false}
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-semibold text-foreground mb-2 block">
                      Monthly Budget <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={formData.monthlyBudget}
                      onValueChange={(v) => handleInputChange("monthlyBudget", v)}
                      required disabled={isLoading}
                    >
                      <SelectTrigger className="h-12 rounded-xl text-sm bg-muted/20 border-border/80">
                        <SelectValue placeholder="Select your monthly budget range" />
                      </SelectTrigger>
                      <SelectContent>
                        {budgetRanges.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-semibold text-foreground mb-3 block">
                      Business Location <span className="text-muted-foreground font-normal">(optional)</span>
                    </Label>
                    <LocationSelector
                      value={{
                        countryId: formData.countryId,
                        stateId: formData.stateId,
                        cityId: formData.cityId,
                        pincode: formData.pincode,
                      }}
                      onChange={(loc) => setFormData(prev => ({
                        ...prev,
                        countryId: loc.countryId || "",
                        stateId: loc.stateId || "",
                        cityId: loc.cityId || "",
                        pincode: loc.pincode || "",
                      }))}
                      disabled={isLoading}
                    />
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-10 pt-6 border-t border-border/60">
                <Button
                  type="button" variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1 || isLoading}
                  className="h-11 px-6 rounded-xl gap-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>

                {currentStep < totalSteps ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    disabled={!validateStep() || isLoading}
                    className="h-11 px-8 rounded-xl gap-2"
                  >
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="h-11 px-8 rounded-xl gap-2"
                  >
                    {isLoading
                      ? <><Loader2 className="h-4 w-4 animate-spin" />Setting up…</>
                      : "Complete Setup"}
                  </Button>
                )}
              </div>
            </motion.form>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}