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
import { Loader2, Globe, Users, MapPin, ArrowLeft } from "lucide-react"
import { toast } from "sonner"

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
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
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
              <Globe className="h-8 w-8 text-primary" />
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight leading-tight text-foreground mb-8">
              Welcome, <span className="text-balance">{session?.user?.name}!</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto lg:mx-0 mb-12 leading-relaxed">
              Let's set up your publisher profile to start monetizing your website and maximizing your revenue potential.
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
                  <Label htmlFor="websiteName" className="text-base font-medium text-foreground mb-2 block">
                    Website Name
                  </Label>
                  <Input
                    id="websiteName"
                    placeholder="My Awesome Blog"
                    value={formData.websiteName}
                    onChange={(e) => handleInputChange("websiteName", e.target.value)}
                    required
                    disabled={isLoading}
                    className="py-4 text-lg"
                  />
                </div>

                <div>
                  <Label htmlFor="websiteUrl" className="text-base font-medium text-foreground mb-2 block">
                    Website URL
                  </Label>
                  <Input
                    id="websiteUrl"
                    type="url"
                    placeholder="https://mywebsite.com"
                    value={formData.websiteUrl}
                    onChange={(e) => handleInputChange("websiteUrl", e.target.value)}
                    required
                    disabled={isLoading}
                    className="py-4 text-lg"
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-base font-medium text-foreground mb-2 block">
                    Website Description
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your website content and target audience..."
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    rows={3}
                    disabled={isLoading}
                    className="resize-none text-lg"
                  />
                </div>

                <div>
                  <Label className="text-base font-medium text-foreground mb-2 block">
                    Category
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => handleInputChange("category", value)}
                    required
                    disabled={isLoading}
                  >
                    <SelectTrigger className="py-4 text-lg">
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

                <div>
                  <Label className="text-base font-medium text-foreground mb-2 block flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Primary Region
                  </Label>
                  <Select
                    value={formData.primaryRegion}
                    onValueChange={(value) => handleInputChange("primaryRegion", value)}
                    required
                    disabled={isLoading}
                  >
                    <SelectTrigger className="py-4 text-lg">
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

                <div>
                  <Label className="text-base font-medium text-foreground mb-2 block flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Monthly Traffic
                  </Label>
                  <Select
                    value={formData.monthlyTraffic}
                    onValueChange={(value) => handleInputChange("monthlyTraffic", value)}
                    required
                    disabled={isLoading}
                  >
                    <SelectTrigger className="py-4 text-lg">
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
                <Globe className="w-16 h-16 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-light text-foreground mb-4">Publisher Setup</div>
                <div className="text-muted-foreground">Monetize your website</div>
                {/* Replace with: <img src="/publisher-onboarding.gif" alt="Publisher Setup" className="w-full h-full object-cover rounded-lg" /> */}
                {/* Dimensions: 400x400px */}
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  )
}