"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Globe, Users, MapPin, ArrowLeft, Target, ChevronRight, ChevronLeft } from "lucide-react"
import { toast } from "sonner"
import { LocationPermission } from "@/components/LocationPermission"
import { LocationSelector } from "@/components/LocationSelector"

const categories = [
  "Technology", "Business", "Entertainment", "Sports", "News", "Lifestyle",
  "Health", "Education", "Travel", "Food", "Fashion", "Gaming", "Other"
]

const regions = [
  "North America", "Europe", "Asia Pacific", "Latin America", 
  "Middle East", "Africa", "Global"
]

const trafficRanges = [
  { value: "1000", label: "Less than 1K monthly visitors" },
  { value: "10000", label: "1K - 10K monthly visitors" },
  { value: "50000", label: "10K - 50K monthly visitors" },
  { value: "100000", label: "50K - 100K monthly visitors" },
  { value: "500000", label: "100K - 500K monthly visitors" },
  { value: "1000000", label: "500K - 1M monthly visitors" },
  { value: "5000000", label: "1M+ monthly visitors" },
]

export default function PublisherOnboardingPage() {
  const { data: session, update } = useSession()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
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

  const totalSteps = 3

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const validateStep = () => {
    switch (currentStep) {
      case 1:
        return formData.websiteName && formData.websiteUrl
      case 2:
        return formData.category && formData.primaryRegion && formData.monthlyTraffic
      case 3:
        return true
      default:
        return false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      // Update user location if captured
      if (location) {
        await fetch('/api/user/location', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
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
      toast.success("Publisher profile created successfully!")
      router.push("/dashboard")
    } catch (error: any) {
      setError(error.message || "An error occurred. Please try again.")
      toast.error(error.message || "Onboarding failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (!session) return <div>Loading...</div>

  if (session?.user?.role !== "PUBLISHER") {
    router.push("/dashboard")
    return null
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      <div className="relative z-10 container mx-auto px-4 py-12">
        <div className="flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-5xl font-light tracking-tight leading-tight text-foreground mb-8">
              Welcome, <span className="text-balance">{session?.user?.name}!</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
              Let's set up your publisher profile to start monetizing your website and maximizing your revenue potential.
            </p>

            <div className="bg-card border rounded-lg shadow-sm p-8">
              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  {[1, 2, 3].map((step) => (
                    <div key={step} className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        step <= currentStep ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                      }`}>
                        {step}
                      </div>
                      {step < 3 && (
                        <div className={`w-16 h-1 mx-2 ${
                          step < currentStep ? 'bg-primary' : 'bg-muted'
                        }`} />
                      )}
                    </div>
                  ))}
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    Step {currentStep} of {totalSteps}
                  </p>
                </div>
              </div>

              {error && (
                <Alert variant="destructive" className="mb-6">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <LocationPermission
                onLocationCaptured={(lat, lng) => setLocation({ latitude: lat, longitude: lng })}
                showSkipOption={true}
              />

              <motion.form
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit}
                className="space-y-8"
              >
                {/* Step 1: Website Information */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div className="text-center mb-8">
                      <h3 className="text-2xl font-semibold text-foreground flex items-center justify-center gap-2">
                        <Globe className="h-6 w-6" />
                        Website Information
                      </h3>
                      <p className="text-muted-foreground mt-2">Tell us about your website</p>
                    </div>
                    
                    <div className="space-y-6">
                      <div>
                        <Label htmlFor="websiteName" className="text-sm font-medium text-foreground mb-2 block">
                          Website Name *
                        </Label>
                        <Input
                          id="websiteName"
                          placeholder="My Awesome Blog"
                          value={formData.websiteName}
                          onChange={(e) => handleInputChange("websiteName", e.target.value)}
                          required
                          disabled={isLoading}
                          className="h-12 text-base"
                        />
                      </div>

                      <div>
                        <Label htmlFor="websiteUrl" className="text-sm font-medium text-foreground mb-2 block">
                          Website URL *
                        </Label>
                        <Input
                          id="websiteUrl"
                          type="url"
                          placeholder="https://mywebsite.com"
                          value={formData.websiteUrl}
                          onChange={(e) => handleInputChange("websiteUrl", e.target.value)}
                          required
                          disabled={isLoading}
                          className="h-12 text-base"
                        />
                      </div>

                      <div>
                        <Label htmlFor="description" className="text-sm font-medium text-foreground mb-2 block">
                          Website Description
                        </Label>
                        <Textarea
                          id="description"
                          placeholder="Describe your website content and target audience..."
                          value={formData.description}
                          onChange={(e) => handleInputChange("description", e.target.value)}
                          rows={4}
                          disabled={isLoading}
                          className="resize-none text-base"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Business Details */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div className="text-center mb-8">
                      <h3 className="text-2xl font-semibold text-foreground flex items-center justify-center gap-2">
                        <Target className="h-6 w-6" />
                        Business Details
                      </h3>
                      <p className="text-muted-foreground mt-2">Help us understand your audience</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="category" className="text-sm font-medium text-foreground">
                          Category *
                        </Label>
                        <Select
                          value={formData.category}
                          onValueChange={(value) => handleInputChange("category", value)}
                          required
                          disabled={isLoading}
                        >
                          <SelectTrigger className="h-12 text-base">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="primaryRegion" className="text-sm font-medium text-foreground flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          Primary Region *
                        </Label>
                        <Select
                          value={formData.primaryRegion}
                          onValueChange={(value) => handleInputChange("primaryRegion", value)}
                          required
                          disabled={isLoading}
                        >
                          <SelectTrigger className="h-12 text-base">
                            <SelectValue placeholder="Select region" />
                          </SelectTrigger>
                          <SelectContent>
                            {regions.map((region) => (
                              <SelectItem key={region} value={region}>
                                {region}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="monthlyTraffic" className="text-sm font-medium text-foreground flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          Monthly Traffic *
                        </Label>
                        <Select
                          value={formData.monthlyTraffic}
                          onValueChange={(value) => handleInputChange("monthlyTraffic", value)}
                          required
                          disabled={isLoading}
                        >
                          <SelectTrigger className="h-12 text-base">
                            <SelectValue placeholder="Select traffic range" />
                          </SelectTrigger>
                          <SelectContent>
                            {trafficRanges.map((range) => (
                              <SelectItem key={range.value} value={range.value}>
                                {range.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Location Details */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <div className="text-center mb-8">
                      <h3 className="text-2xl font-semibold text-foreground flex items-center justify-center gap-2">
                        <MapPin className="h-6 w-6" />
                        Location Details
                      </h3>
                      <p className="text-muted-foreground mt-2">Your business location information</p>
                    </div>
                    
                    <div className="space-y-6">
                      <LocationSelector
                        value={{
                          countryId: formData.countryId,
                          stateId: formData.stateId,
                          cityId: formData.cityId,
                          pincode: formData.pincode,
                        }}
                        onChange={(location) => {
                          setFormData(prev => ({
                            ...prev,
                            countryId: location.countryId || '',
                            stateId: location.stateId || '',
                            cityId: location.cityId || '',
                            pincode: location.pincode || '',
                          }))
                        }}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between pt-6 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    disabled={currentStep === 1 || isLoading}
                    className="h-12 px-6"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>

                  {currentStep < totalSteps ? (
                    <Button
                      type="button"
                      onClick={nextStep}
                      disabled={!validateStep() || isLoading}
                      className="h-12 px-6"
                    >
                      Next
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="h-12 px-6"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Setting up profile...
                        </>
                      ) : (
                        "Complete Setup"
                      )}
                    </Button>
                  )}
                </div>
              </motion.form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}