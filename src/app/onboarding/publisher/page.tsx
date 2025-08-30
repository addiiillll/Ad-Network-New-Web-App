"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Globe, Users, MapPin, ArrowLeft, Sparkles, CheckCircle } from "lucide-react"
import { toast } from "sonner"

const categories = [
  "Technology",
  "Business",
  "Entertainment",
  "Sports",
  "News",
  "Lifestyle",
  "Health",
  "Education",
  "Travel",
  "Food",
  "Fashion",
  "Gaming",
  "Other"
]

const regions = [
  "North America",
  "Europe",
  "Asia Pacific",
  "Latin America",
  "Middle East",
  "Africa",
  "Global"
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
  const [mounted, setMounted] = useState(false)
  const [formData, setFormData] = useState({
    websiteUrl: "",
    websiteName: "",
    description: "",
    category: "",
    monthlyTraffic: "",
    region: "",
    primaryRegion: "",
  })

  useEffect(() => {
    setMounted(true)
    // Set dark theme
    const root = window.document.documentElement
    root.classList.remove("light", "system")
    root.classList.add("dark")
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/onboarding/publisher", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Onboarding failed")
      }

      // Update session to reflect onboarding completion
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

  if (!session) {
    return <div>Loading...</div>
  }

  // Redirect if user is not a publisher
  if (session?.user?.role !== "PUBLISHER") {
    router.push("/dashboard")
    return null
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="min-h-screen w-full relative bg-black">
      {/* Pearl Mist Background with Top Glow */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background: "radial-gradient(ellipse 50% 35% at 50% 0%, rgba(226, 232, 240, 0.12), transparent 60%), #000000",
        }}
      />

      {/* Back to Dashboard Button */}
      <div className="absolute top-6 left-6 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/dashboard")}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-2xl"
        >
          {/* Glassmorphism Card */}
          <div className="bg-background/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-2xl p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="mb-6"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                  <Globe className="h-8 w-8 text-primary" />
                </div>
                <h1 className="text-3xl font-bold text-foreground">
                  Welcome, {session?.user?.name}!
                </h1>
                <p className="text-muted-foreground mt-2">
                  Let&apos;s set up your publisher profile to start monetizing your website
                </p>
              </motion.div>
            </div>

            {/* Form */}
            <motion.form
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              onSubmit={handleSubmit}
              className="space-y-6"
            >
              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
                    <AlertDescription className="text-destructive">{error}</AlertDescription>
                  </Alert>
                </motion.div>
              )}

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="websiteName" className="text-foreground font-medium">
                      Website Name
                    </Label>
                    <Input
                      id="websiteName"
                      placeholder="My Awesome Blog"
                      value={formData.websiteName}
                      onChange={(e) => handleInputChange("websiteName", e.target.value)}
                      required
                      disabled={isLoading}
                      className="bg-background/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 transition-all duration-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="websiteUrl" className="text-foreground font-medium">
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
                      className="bg-background/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 transition-all duration-200"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-foreground font-medium">
                    Website Description
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your website content and target audience..."
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    rows={3}
                    disabled={isLoading}
                    className="bg-background/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 transition-all duration-200 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-foreground font-medium">Category</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => handleInputChange("category", value)}
                      required
                      disabled={isLoading}
                    >
                      <SelectTrigger className="bg-background/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 transition-all duration-200">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="bg-background/95 backdrop-blur-sm border-border/50">
                        {categories.map((category) => (
                          <SelectItem key={category} value={category} className="hover:bg-background/80">
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-foreground font-medium">Primary Region</Label>
                    <Select
                      value={formData.primaryRegion}
                      onValueChange={(value) => handleInputChange("primaryRegion", value)}
                      required
                      disabled={isLoading}
                    >
                      <SelectTrigger className="bg-background/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 transition-all duration-200">
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent className="bg-background/95 backdrop-blur-sm border-border/50">
                        {regions.map((region) => (
                          <SelectItem key={region} value={region} className="hover:bg-background/80">
                            {region}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-foreground font-medium">
                    <Users className="h-4 w-4" />
                    Monthly Traffic
                  </Label>
                  <Select
                    value={formData.monthlyTraffic}
                    onValueChange={(value) => handleInputChange("monthlyTraffic", value)}
                    required
                    disabled={isLoading}
                  >
                    <SelectTrigger className="bg-background/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 transition-all duration-200">
                      <SelectValue placeholder="Select traffic range" />
                    </SelectTrigger>
                    <SelectContent className="bg-background/95 backdrop-blur-sm border-border/50">
                      {trafficRanges.map((range) => (
                        <SelectItem key={range.value} value={range.value} className="hover:bg-background/80">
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
                className="w-full bg-gradient-to-b from-primary to-primary/80 text-primary-foreground shadow-[0px_2px_0px_0px_rgba(255,255,255,0.3)_inset] hover:-translate-y-0.5 transition-all duration-200 font-semibold py-6"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Setting up your profile...
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Complete Setup
                  </>
                )}
              </Button>
            </motion.form>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
