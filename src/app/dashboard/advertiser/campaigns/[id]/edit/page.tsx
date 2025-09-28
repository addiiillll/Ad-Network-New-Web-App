"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, Save, Loader2, Play, Pause } from "lucide-react"
import { toast } from "sonner"
import { PricingModel, Campaign } from "@/lib/types"
import Link from "next/link"

const REGIONS = [
  "North America", "Europe", "Asia Pacific", "Latin America", 
  "Middle East", "Africa", "Global"
]

const CATEGORIES = [
  "Technology", "Business", "Entertainment", "Sports", "News",
  "Lifestyle", "Fashion", "Health", "Education", "Finance"
]

export default function EditCampaignPage() {
  const router = useRouter()
  const params = useParams()
  const { data: session } = useSession()
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    budget: 0,
    dailyBudget: 0,
    pricingModel: "CPC" as PricingModel,
    bidAmount: 0,
    targetRegions: [] as string[],
    targetCategories: [] as string[],
  })

  useEffect(() => {
    if (params.id) {
      fetchCampaign()
    }
  }, [params.id])

  const fetchCampaign = async () => {
    try {
      setIsLoading(true)
      
      const response = await fetch(`/api/advertiser/campaigns/${params.id}`)
      
      if (!response.ok) {
        if (response.status === 404) {
          toast.error("Campaign not found")
          router.push("/dashboard/advertiser/campaigns")
          return
        }
        throw new Error("Failed to fetch campaign")
      }
      
      const data = await response.json()
      const campaignData = data.campaign
      
      setCampaign(campaignData)
      setFormData({
        name: campaignData.name || "",
        description: campaignData.description || "",
        budget: campaignData.budget || 0,
        dailyBudget: campaignData.dailyBudget || 0,
        pricingModel: campaignData.pricingModel || "CPC",
        bidAmount: campaignData.bidAmount || 0,
        targetRegions: campaignData.targetRegions || [],
        targetCategories: campaignData.targetCategories || [],
      })
    } catch (error) {
      console.error("Failed to fetch campaign:", error)
      toast.error("Failed to load campaign")
      router.push("/dashboard/advertiser/campaigns")
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleRegionChange = (region: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      targetRegions: checked
        ? [...prev.targetRegions, region]
        : prev.targetRegions.filter(r => r !== region)
    }))
  }

  const handleCategoryChange = (category: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      targetCategories: checked
        ? [...prev.targetCategories, category]
        : prev.targetCategories.filter(c => c !== category)
    }))
  }

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error("Campaign name is required")
      return false
    }
    if (formData.budget <= 0) {
      toast.error("Budget must be greater than 0")
      return false
    }
    if (formData.bidAmount <= 0) {
      toast.error("Bid amount must be greater than 0")
      return false
    }
    if (formData.dailyBudget > 0 && formData.dailyBudget > formData.budget) {
      toast.error("Daily budget cannot exceed total budget")
      return false
    }
    if (formData.targetRegions.length === 0) {
      toast.error("Please select at least one target region")
      return false
    }
    if (formData.targetCategories.length === 0) {
      toast.error("Please select at least one target category")
      return false
    }
    return true
  }

  const handleSave = async () => {
    if (!validateForm()) return

    try {
      setIsSaving(true)
      
      const response = await fetch(`/api/advertiser/campaigns/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to update campaign")
      }

      toast.success("Campaign updated successfully!")
      router.push("/dashboard/advertiser/campaigns")
    } catch (error) {
      console.error("Failed to update campaign:", error)
      toast.error(error instanceof Error ? error.message : "Failed to update campaign")
    } finally {
      setIsSaving(false)
    }
  }

  const handleStatusChange = async (newStatus: string) => {
    try {
      setIsUpdatingStatus(true)
      
      const response = await fetch(`/api/advertiser/campaigns/${params.id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to update campaign status")
      }

      toast.success(`Campaign ${newStatus.toLowerCase()} successfully!`)
      fetchCampaign() // Refresh campaign data
    } catch (error) {
      console.error("Failed to update campaign status:", error)
      toast.error(error instanceof Error ? error.message : "Failed to update campaign status")
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount)
  }

  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    )
  }

  if (!campaign) {
    return (
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">Campaign Not Found</h2>
          <Link href="/dashboard/advertiser/campaigns">
            <Button>Back to Campaigns</Button>
          </Link>
        </div>
    )
  }

  return (
      <div className="flex-1 space-y-12 p-8 pt-6">
        {/* Header */}
        <div className="flex items-center gap-6">
          <div>
            <h1 className="text-4xl sm:text-5xl lg:text-5xl font-light tracking-tight leading-tight text-foreground mb-8">
              Edit <span className="text-balance">Campaign</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Update your campaign settings and targeting preferences.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Information */}
            <Card className="border-border/50">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl font-light text-foreground">Basic Information</CardTitle>
                <CardDescription className="text-lg text-muted-foreground leading-relaxed">
                  Update your campaign name and description
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Campaign Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Enter campaign name"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Describe your campaign"
                    rows={3}
                    className="mt-2"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Budget & Pricing */}
            <Card className="border-border/50">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl font-light text-foreground">Budget & Pricing</CardTitle>
                <CardDescription className="text-lg text-muted-foreground leading-relaxed">
                  Set your campaign budget and bidding strategy
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="budget">Total Budget (₹) *</Label>
                    <Input
                      id="budget"
                      type="number"
                      value={formData.budget}
                      onChange={(e) => handleInputChange("budget", parseFloat(e.target.value) || 0)}
                      min="1"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="dailyBudget">Daily Budget (₹)</Label>
                    <Input
                      id="dailyBudget"
                      type="number"
                      value={formData.dailyBudget}
                      onChange={(e) => handleInputChange("dailyBudget", parseFloat(e.target.value) || 0)}
                      min="0"
                      className="mt-2"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pricingModel">Pricing Model *</Label>
                    <Select
                      value={formData.pricingModel}
                      onValueChange={(value) => handleInputChange("pricingModel", value)}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CPC">CPC (Cost Per Click)</SelectItem>
                        <SelectItem value="CPM">CPM (Cost Per 1000 Impressions)</SelectItem>
                        <SelectItem value="CPA">CPA (Cost Per Action)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="bidAmount">Bid Amount (₹) *</Label>
                    <Input
                      id="bidAmount"
                      type="number"
                      step="0.01"
                      value={formData.bidAmount}
                      className="mt-2"
                      onChange={(e) => handleInputChange("bidAmount", parseFloat(e.target.value) || 0)}
                      min="0.01"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Targeting */}
            <Card className="border-border/50">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl font-light text-foreground">Targeting</CardTitle>
                <CardDescription className="text-lg text-muted-foreground leading-relaxed">
                  Define your target audience and regions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label className="text-base font-medium">Target Regions *</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
                    {REGIONS.map((region) => (
                      <div key={region} className="flex items-center space-x-2">
                        <Checkbox
                          id={`region-${region}`}
                          checked={formData.targetRegions.includes(region)}
                          onCheckedChange={(checked) => handleRegionChange(region, checked as boolean)}
                        />
                        <Label htmlFor={`region-${region}`} className="text-sm">
                          {region}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-base font-medium">Target Categories *</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
                    {CATEGORIES.map((category) => (
                      <div key={category} className="flex items-center space-x-2">
                        <Checkbox
                          id={`category-${category}`}
                          checked={formData.targetCategories.includes(category)}
                          onCheckedChange={(checked) => handleCategoryChange(category, checked as boolean)}
                        />
                        <Label htmlFor={`category-${category}`} className="text-sm">
                          {category}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Campaign Status */}
            <Card className="border-border/50">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl font-light text-foreground">Campaign Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Status:</span>
                    <span className={`text-sm font-medium ${
                      campaign.status === "ACTIVE" ? "text-green-600" :
                      campaign.status === "PAUSED" ? "text-yellow-600" :
                      campaign.status === "DRAFT" ? "text-gray-600" :
                      "text-red-600"
                    }`}>
                      {campaign.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Spent:</span>
                    <span className="text-sm font-medium">{formatCurrency(campaign.spent || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Remaining:</span>
                    <span className="text-sm font-medium">{formatCurrency(campaign.remainingBudget || 0)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="border-border/50">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl font-light text-foreground">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Campaign Status Actions */}
                {campaign.status === "PENDING" && (
                  <Button 
                    onClick={() => handleStatusChange("ACTIVE")}
                    disabled={isUpdatingStatus}
                    size="lg"
                    className="w-full px-8 py-4 text-lg font-medium bg-green-600 hover:bg-green-700"
                  >
                    {isUpdatingStatus ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Activating...
                      </>
                    ) : (
                      <>
                        <Play className="h-5 w-5 mr-2" />
                        Activate Campaign
                      </>
                    )}
                  </Button>
                )}
                
                {campaign.status === "ACTIVE" && (
                  <Button 
                    onClick={() => handleStatusChange("PAUSED")}
                    disabled={isUpdatingStatus}
                    variant="outline"
                    size="lg"
                    className="w-full px-8 py-4 text-lg font-medium"
                  >
                    {isUpdatingStatus ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Pausing...
                      </>
                    ) : (
                      <>
                        <Pause className="h-5 w-5 mr-2" />
                        Pause Campaign
                      </>
                    )}
                  </Button>
                )}
                
                {campaign.status === "PAUSED" && (
                  <Button 
                    onClick={() => handleStatusChange("ACTIVE")}
                    disabled={isUpdatingStatus}
                    size="lg"
                    className="w-full px-8 py-4 text-lg font-medium bg-green-600 hover:bg-green-700"
                  >
                    {isUpdatingStatus ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Resuming...
                      </>
                    ) : (
                      <>
                        <Play className="h-5 w-5 mr-2" />
                        Resume Campaign
                      </>
                    )}
                  </Button>
                )}

                <Button 
                  onClick={handleSave}
                  disabled={isSaving}
                  size="lg"
                  className="w-full px-8 py-4 text-lg font-medium"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-5 w-5 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
                <Link href={`/dashboard/advertiser/campaigns/${campaign.id}`} className="block">
                  <Button variant="outline" size="lg" className="w-full px-8 py-4 text-lg font-medium">
                    View Details
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
  )
}
