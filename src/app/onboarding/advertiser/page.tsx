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
import { Loader2, Building, DollarSign, Target, ArrowLeft, Megaphone } from "lucide-react"
import { toast } from "sonner"

const industries = [
  "Technology", "E-commerce", "Finance", "Healthcare", "Education", "Real Estate",
  "Automotive", "Travel", "Food & Beverage", "Fashion", "Gaming", "Entertainment",
  "B2B Services", "Other"
]

const budgetRanges = [
  { value: "1000", label: "$500 - $1,000" },
  { value: "5000", label: "$1,000 - $5,000" },
  { value: "10000", label: "$5,000 - $10,000" },
  { value: "25000", label: "$10,000 - $25,000" },
  { value: "50000", label: "$25,000 - $50,000" },
  { value: "100000", label: "$50,000+" },
]

export default function AdvertiserOnboardingPage() {
  const { data: session, update } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    companyName: "",
    website: "",
    description: "",
    industry: "",
    budget: "",
    monthlyBudget: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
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

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (!session) return <div>Loading...</div>

  if (session?.user?.role !== "ADVERTISER") {
    router.push("/dashboard")
    return null
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      {/* Grid Background */}
      <div className="absolute inset-0 grid-background dark:grid-background opacity-50" />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />

      {/* Back to Dashboard */}
      <div className="absolute top-6 left-6 z-50">
        <Link href="/dashboard">
          <Button variant="outline" size="lg" className="px-8 py-4 text-lg font-medium bg-transparent">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center lg:text-left max-w-5xl mx-auto lg:mx-0"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-6 lg:mx-0 mx-auto">
              <Megaphone className="h-8 w-8 text-primary" />
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight leading-tight text-foreground mb-8">
              Welcome, <span className="text-balance">{session?.user?.name}!</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto lg:mx-0 mb-12 leading-relaxed">
              Let's set up your advertiser profile to start running targeted campaigns and reaching your ideal audience.
            </p>

            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              onSubmit={handleSubmit}
              className="max-w-md mx-auto lg:mx-0 space-y-6"
            >
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-4">
                <div>
                  <Label htmlFor="companyName" className="text-base font-medium text-foreground mb-2 block">
                    Company Name
                  </Label>
                  <Input
                    id="companyName"
                    placeholder="Acme Corporation"
                    value={formData.companyName}
                    onChange={(e) => handleInputChange("companyName", e.target.value)}
                    required
                    disabled={isLoading}
                    className="py-4 text-lg"
                  />
                </div>

                <div>
                  <Label htmlFor="website" className="text-base font-medium text-foreground mb-2 block">
                    Company Website
                  </Label>
                  <Input
                    id="website"
                    type="url"
                    placeholder="https://company.com"
                    value={formData.website}
                    onChange={(e) => handleInputChange("website", e.target.value)}
                    disabled={isLoading}
                    className="py-4 text-lg"
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-base font-medium text-foreground mb-2 block">
                    Company Description
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your company, products, and target audience..."
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    rows={3}
                    disabled={isLoading}
                    className="resize-none text-lg"
                  />
                </div>

                <div>
                  <Label className="text-base font-medium text-foreground mb-2 block flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Industry
                  </Label>
                  <Select
                    value={formData.industry}
                    onValueChange={(value) => handleInputChange("industry", value)}
                    required
                    disabled={isLoading}
                  >
                    <SelectTrigger className="py-4 text-lg">
                      <SelectValue placeholder="Select your industry" />
                    </SelectTrigger>
                    <SelectContent>
                      {industries.map((industry) => (
                        <SelectItem key={industry} value={industry}>
                          {industry}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-base font-medium text-foreground mb-2 block flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Monthly Budget
                  </Label>
                  <Select
                    value={formData.monthlyBudget}
                    onValueChange={(value) => handleInputChange("monthlyBudget", value)}
                    required
                    disabled={isLoading}
                  >
                    <SelectTrigger className="py-4 text-lg">
                      <SelectValue placeholder="Select budget range" />
                    </SelectTrigger>
                    <SelectContent>
                      {budgetRanges.map((range) => (
                        <SelectItem key={range.value} value={range.value}>
                          {range.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                size="lg"
                className="w-full px-8 py-4 text-lg font-medium mt-8"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Setting up profile...
                  </>
                ) : (
                  "Complete Setup"
                )}
              </Button>
            </motion.form>
          </motion.div>

          {/* Image Aside - Desktop Only */}
          <motion.aside
            initial={{ opacity: 0, x: 150 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            className="hidden lg:flex justify-center items-center"
          >
            <div className="w-full max-w-md aspect-square bg-muted/20 rounded-lg flex items-center justify-center shadow-lg overflow-hidden">
              {/* Image placeholder - 400x400px */}
              <div className="text-center p-8">
                <Building className="w-16 h-16 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-light text-foreground mb-4">Advertiser Setup</div>
                <div className="text-muted-foreground">Start your campaigns</div>
                {/* Replace with: <img src="/advertiser-onboarding.gif" alt="Advertiser Setup" className="w-full h-full object-cover rounded-lg" /> */}
                {/* Dimensions: 400x400px */}
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  )
}