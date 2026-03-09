"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"

import {
  User,
  Globe,
  Bell,
  Shield,
  CreditCard,
  Save,
  AlertTriangle,
  Trash2
} from "lucide-react"
import DomainVerificationComponent from "@/components/publisher/domain-verification"
import { toast } from "sonner"

interface PublisherSettings {
  // Profile
  name: string
  email: string
  websiteName: string
  websiteUrl: string
  description: string
  category: string
  region: string

  // Notifications
  emailNotifications: boolean
  performanceAlerts: boolean
  payoutNotifications: boolean

  // Payout
  payoutMethod: string
  paypalEmail: string
  bankAccount: string
  minimumPayout: number

  // Privacy
  dataRetention: number
  analyticsSharing: boolean
}

export default function SettingsPage() {
  const { data: session } = useSession()
  const [settings, setSettings] = useState<PublisherSettings>({
    name: "",
    email: "",
    websiteName: "",
    websiteUrl: "",
    description: "",
    category: "",
    region: "",
    emailNotifications: true,
    performanceAlerts: true,
    payoutNotifications: true,
    payoutMethod: "paypal",
    paypalEmail: "",
    bankAccount: "",
    minimumPayout: 50,
    dataRetention: 90,
    analyticsSharing: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (session) {
      fetchSettings()
    }
  }, [session])

  const fetchSettings = async () => {
    if (!session?.user) {
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      // Try to fetch from publisher dashboard API first
      const response = await fetch('/api/publisher/dashboard')
      let profileData: any = {}

      if (response.ok) {
        const data = await response.json()
        profileData = data.profile || {}
      }

      setSettings({
        name: session.user.name || "",
        email: session.user.email || "",
        websiteName: profileData.websiteName || "My Tech Blog",
        websiteUrl: profileData.websiteUrl || "https://mytechblog.com",
        description: "A blog about the latest technology trends and tutorials",
        category: profileData.category || "Technology",
        region: profileData.region || "North America",
        emailNotifications: true,
        performanceAlerts: true,
        payoutNotifications: true,
        payoutMethod: "paypal",
        paypalEmail: session.user.email || "",
        bankAccount: "",
        minimumPayout: 50,
        dataRetention: 90,
        analyticsSharing: false,
      })
    } catch (error) {
      console.error("Failed to fetch settings:", error)
      toast.error("Failed to load settings")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      // Mock save for now
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast.success("Settings saved successfully!")
    } catch (error) {
      console.error("Failed to save settings:", error)
      toast.error("Failed to save settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (field: keyof PublisherSettings, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }))
  }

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

  if (isLoading || !session) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-8 p-0">
      {/* Premium Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            Account <span className="text-brand">Configuration</span>
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground font-medium max-w-lg">
            Manage your publisher profile, monetization preferences and security protocols.
          </p>
        </div>

        <Button onClick={handleSave} disabled={isSaving} className="h-12 px-8 rounded-2xl bg-brand font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-brand/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
          {isSaving ? (
            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Commit Changes
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {/* Profile Section */}
          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl overflow-hidden">
            <CardHeader className="p-6 md:p-8 pb-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                  <User className="h-6 w-6" />
                </div>
                <div className="space-y-0.5">
                  <CardTitle className="text-lg font-bold text-foreground">Identity & Profile</CardTitle>
                  <p className="text-[11px] font-bold text-muted-foreground/60 uppercase tracking-tight">Personal authentication details</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 space-y-6 pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Legal Name</Label>
                  <Input
                    id="name"
                    value={settings.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30 px-5"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Contact Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={settings.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30 px-5"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Domain Verification */}
          <DomainVerificationComponent />

          {/* Website Information */}
          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl overflow-hidden">
            <CardHeader className="p-6 md:p-8 pb-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                  <Globe className="h-6 w-6" />
                </div>
                <div className="space-y-0.5">
                  <CardTitle className="text-lg font-black text-foreground">Digital Inventory</CardTitle>
                  <p className="text-[11px] font-bold text-muted-foreground/60 uppercase tracking-tight">Website metadata and categorization</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 space-y-6 pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="websiteName" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Site Label</Label>
                  <Input
                    id="websiteName"
                    value={settings.websiteName}
                    onChange={(e) => handleInputChange("websiteName", e.target.value)}
                    className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30 px-5"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="websiteUrl" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Root URL</Label>
                  <Input
                    id="websiteUrl"
                    type="url"
                    value={settings.websiteUrl}
                    onChange={(e) => handleInputChange("websiteUrl", e.target.value)}
                    className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30 px-5"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Platform Synopsis</Label>
                <Textarea
                  id="description"
                  value={settings.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  rows={4}
                  className="border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30 px-5 py-4 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Niche Classification</Label>
                  <Select
                    value={settings.category}
                    onValueChange={(value) => handleInputChange("category", value)}
                  >
                    <SelectTrigger className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-border/40">
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Operational Region</Label>
                  <Select
                    value={settings.region}
                    onValueChange={(value) => handleInputChange("region", value)}
                  >
                    <SelectTrigger className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-border/40">
                      {regions.map((region) => (
                        <SelectItem key={region} value={region}>{region}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Settings */}
        <div className="space-y-8">
          {/* Payout Channels */}
          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl overflow-hidden p-6 md:p-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center text-brand">
                  <CreditCard className="h-5 w-5" />
                </div>
                <h4 className="font-black text-foreground">Liquidity Setup</h4>
              </div>

              <div className="space-y-6 pt-4 border-t border-border/40">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Payout Protocol</Label>
                  <Select
                    value={settings.payoutMethod}
                    onValueChange={(value) => handleInputChange("payoutMethod", value)}
                  >
                    <SelectTrigger className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-border/40">
                      <SelectItem value="paypal">PayPal Gateway</SelectItem>
                      <SelectItem value="bank">Direct Transfer</SelectItem>
                      <SelectItem value="stripe">Stripe Connect</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Settlement Threshold</Label>
                  <Select
                    value={settings.minimumPayout.toString()}
                    onValueChange={(value) => handleInputChange("minimumPayout", parseInt(value))}
                  >
                    <SelectTrigger className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-border/40">
                      <SelectItem value="25">$25.00 USD</SelectItem>
                      <SelectItem value="50">$50.00 USD</SelectItem>
                      <SelectItem value="100">$100.00 USD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {settings.payoutMethod === "paypal" && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <Label htmlFor="paypalEmail" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">PayPal Ledger Email</Label>
                    <Input
                      id="paypalEmail"
                      type="email"
                      value={settings.paypalEmail}
                      onChange={(e) => handleInputChange("paypalEmail", e.target.value)}
                      className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30 px-5"
                    />
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Communication Logic */}
          <Card className="border-border/40 bg-background/40 backdrop-blur-md rounded-3xl p-6 md:p-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                  <Bell className="h-5 w-5" />
                </div>
                <h4 className="font-black text-foreground text-sm">Signal Settings</h4>
              </div>

              <div className="space-y-6 pt-4 border-t border-border/40">
                {[
                  { id: "emailNotifications", label: "Email Updates", desc: "Critical system alerts" },
                  { id: "performanceAlerts", label: "Yield Volatility", desc: "RPM shift detection" },
                  { id: "payoutNotifications", label: "Settlement Logs", desc: "Payout confirmation" },
                ].map((item) => (
                  <div key={item.id} className="flex items-center justify-between group">
                    <div className="space-y-0.5">
                      <Label className="text-[11px] font-black text-foreground">{item.label}</Label>
                      <p className="text-[10px] text-muted-foreground/60 font-medium">{item.desc}</p>
                    </div>
                    <Switch
                      checked={(settings as any)[item.id]}
                      onCheckedChange={(checked) => handleInputChange(item.id as any, checked)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-500/20 bg-red-500/5 backdrop-blur-md rounded-3xl p-6 md:p-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h4 className="font-black text-red-600 text-sm italic">Destructive Actions</h4>
              </div>
              <p className="text-[10px] text-red-600/60 font-medium leading-relaxed uppercase tracking-tighter">
                ACCOUNT TERMINATION WILL ERASE ALL REVENUE HISTORY, DOMAIN REPUTATION, AND CREATIVE ASSETS PERMANENTLY.
              </p>
              <Button variant="destructive" className="w-full h-12 rfont-bold text-sm h-12 bg-red-500 font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-red-500/20 hover:scale-[1.02] transition-all">
                <Trash2 className="mr-2 h-4 w-4" />
                Terminate Account
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
