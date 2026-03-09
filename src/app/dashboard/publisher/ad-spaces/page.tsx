"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"

import {
  Plus,
  Edit,
  Trash2,
  Eye,
  MousePointer,
  DollarSign,
  Globe,
  Settings,
  Copy,
  Code,
  Scan,
  Wand2,
  CheckCircle,
  AlertCircle,
  Shield
} from "lucide-react"
import { toast } from "sonner"
import { AdFormat, AdSizeType, AdCategory } from "@prisma/client"
import { AdSizeSelector } from "@/components/ui/ad-size-selector"
import { AdSize, getAdSizeById } from "@/lib/ad-sizes"
import { useAppDispatch, useAppSelector } from "@/lib/store"
import {
  fetchAdSpaces,
  createAdSpace,
  updateAdSpace,
  scanWebsite,
  clearError,
  clearScanResults
} from "@/store/slices/adSpacesSlice"
import {
  setCreateAdSpaceDialogOpen,
  setScanDialogOpen
} from "@/store/slices/uiSlice"
import DomainVerification from "@/components/publisher/domain-verification"
import IntegrationGuide from "@/components/publisher/IntegrationGuide"

export default function AdSpacesPage() {
  const dispatch = useAppDispatch()

  // Redux state
  const {
    adSpaces,
    isLoading,
    isScanning,
    isCreating,
    scanResults,
    error
  } = useAppSelector((state) => state.adSpaces)

  const {
    isCreateAdSpaceDialogOpen,
    isScanDialogOpen
  } = useAppSelector((state) => state.ui)

  // Local state for form
  const [newAdSpace, setNewAdSpace] = useState({
    name: "",
    format: "BANNER" as AdFormat,
    sizeType: undefined as AdSizeType | undefined,
    category: undefined as AdCategory | undefined,
    width: 728,
    height: 90,
    position: "",
    placement: "header" as string,
    isResponsive: false,
  })
  const [selectedAdSize, setSelectedAdSize] = useState<AdSize | undefined>()

  const [isVerified, setIsVerified] = useState(false)
  const [selectedAdSpaceForIntegration, setSelectedAdSpaceForIntegration] = useState<any>(null)
  const [apiKey, setApiKey] = useState('')

  // Check verification status
  useEffect(() => {
    const checkVerification = async () => {
      try {
        const response = await fetch('/api/publisher/domain-verification')
        if (response.ok) {
          const data = await response.json()
          setIsVerified(data.isVerified)
        }
      } catch (error) {
        console.error('Failed to check verification:', error)
      }
    }
    checkVerification()
  }, [])

  // Fetch API key for integration
  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const response = await fetch('/api/publisher/api-keys')
        if (response.ok) {
          const data = await response.json()
          setApiKey(data.credentials?.apiKey || '')
        }
      } catch (error) {
        console.error('Failed to fetch API key:', error)
      }
    }
    if (isVerified) {
      fetchApiKey()
    }
  }, [isVerified])

  useEffect(() => {
    dispatch(fetchAdSpaces())
  }, [dispatch])

  // Show error toast when there's an error
  useEffect(() => {
    if (error) {
      toast.error(error)
      dispatch(clearError())
    }
  }, [error, dispatch])

  const handleCreateAdSpace = async () => {
    try {
      // Validate form
      if (!newAdSpace.name || !newAdSpace.position) {
        toast.error("Please fill in all required fields")
        return
      }

      const result = await dispatch(createAdSpace({
        ...newAdSpace,
        isActive: true
      }))

      if (createAdSpace.fulfilled.match(result)) {
        dispatch(setCreateAdSpaceDialogOpen(false))
        setNewAdSpace({
          name: "",
          format: "BANNER",
          sizeType: undefined,
          category: undefined,
          width: 728,
          height: 90,
          position: "",
          placement: "header",
          isResponsive: false,
        })
        setSelectedAdSize(undefined)
        toast.success("Ad space created successfully!")
      }
    } catch (error) {
      console.error("Failed to create ad space:", error)
    }
  }

  const toggleAdSpaceStatus = async (id: string, isActive: boolean) => {
    try {
      const result = await dispatch(updateAdSpace({
        id,
        updates: { isActive }
      }))

      if (updateAdSpace.fulfilled.match(result)) {
        toast.success(`Ad space ${isActive ? "activated" : "deactivated"}`)
      }
    } catch (error) {
      console.error("Failed to update ad space:", error)
    }
  }

  const showIntegrationGuide = (adSpace: any) => {
    setSelectedAdSpaceForIntegration(adSpace)
  }

  const handleScanWebsite = async (autoCreate: boolean = false) => {
    try {
      // Get publisher's website URL from profile
      const profileResponse = await fetch("/api/publisher/dashboard")
      if (!profileResponse.ok) {
        throw new Error("Failed to get publisher profile")
      }

      const profileData = await profileResponse.json()
      const websiteUrl = profileData.profile?.websiteUrl

      if (!websiteUrl) {
        throw new Error("No website URL found in your profile")
      }

      const result = await dispatch(scanWebsite({ url: websiteUrl, autoCreate }))

      if (scanWebsite.fulfilled.match(result)) {
        if (autoCreate && result.payload.autoCreated > 0) {
          toast.success(`Successfully created ${result.payload.autoCreated} ad spaces!`)
          dispatch(setScanDialogOpen(false))
        } else {
          toast.success("Website scanned successfully!")
        }
      }
    } catch (error) {
      console.error("Failed to scan website:", error)
    }
  }

  const createAdSpaceFromSuggestion = async (suggestion: any) => {
    try {
      const result = await dispatch(createAdSpace({
        name: suggestion.name,
        format: suggestion.format,
        width: suggestion.width,
        height: suggestion.height,
        position: suggestion.position,
        isResponsive: false,
        isActive: true,
      }))

      if (createAdSpace.fulfilled.match(result)) {
        toast.success(`Created ad space: ${suggestion.name}`)
      }
    } catch (error) {
      console.error("Failed to create ad space from suggestion:", error)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num)
  }

  const getFormatBadgeColor = (format: AdFormat) => {
    switch (format) {
      case "BANNER":
        return "bg-blue-500/10 text-blue-500"
      case "VIDEO":
        return "bg-purple-500/10 text-purple-500"
      case "NATIVE":
        return "bg-emerald-500/10 text-emerald-500"
      case "POPUP":
        return "bg-orange-500/10 text-orange-500"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="flex-1 space-y-8 p-0">
      {/* Premium Header Section */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              Ad <span className="text-brand">Spaces</span>
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground font-medium max-w-lg">
              Manage your inventory and optimize placements for maximum revenue.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Dialog open={isScanDialogOpen} onOpenChange={(open) => dispatch(setScanDialogOpen(open))}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="h-10 px-4 text-xs font-bold rounded-xl border-border/60 hover:bg-brand/5 hover:text-brand transition-all"
                  disabled={!isVerified}
                >
                  <Scan className="mr-2 h-4 w-4" />
                  Scan Website
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] rounded-3xl">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold">Smart Inventory Scan</DialogTitle>
                  <DialogDescription className="text-sm font-medium">
                    Analyze your website structure to discover optimal ad placements automatically.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {!scanResults ? (
                    <div className="text-center py-10 bg-muted/20 rounded-2xl border border-dashed border-border/60">
                      <div className="relative mb-6 flex justify-center">
                        <div className="absolute inset-0 bg-brand/20 blur-2xl rounded-full scale-110 opacity-30" />
                        <Scan className="h-14 w-14 text-brand relative z-10 opacity-80" />
                      </div>
                      <p className="text-muted-foreground mb-6 max-w-xs mx-auto text-xs font-medium">
                        Our scanner will identify best-performing spots based on IAB standards.
                      </p>
                      <div className="flex gap-3 justify-center">
                        <Button
                          className="rounded-xl font-bold text-xs h-10 px-5"
                          onClick={() => handleScanWebsite(false)}
                          disabled={isScanning}
                        >
                          {isScanning ? "Scanning..." : "Scan & Preview"}
                        </Button>
                        <Button
                          onClick={() => handleScanWebsite(true)}
                          disabled={isScanning}
                          variant="outline"
                          className="rounded-xl font-bold text-xs h-10 px-5 border-border/60"
                        >
                          {isScanning ? "Scanning..." : "Scan & Auto-Create"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="border rounded-lg p-4">
                        <h4 className="font-medium mb-2">Website Analysis</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Title:</span>
                            <p className="font-medium">{scanResults.websiteInfo?.title}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Mobile Responsive:</span>
                            <p className="font-medium">
                              {scanResults.websiteInfo?.mobileResponsive ? "Yes" : "No"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-3">Suggested Ad Spaces ({scanResults.suggestions?.length || 0})</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {scanResults.suggestions?.map((suggestion: any, index: number) => (
                            <div key={index} className="border rounded-lg p-3">
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h5 className="font-medium">{suggestion.name}</h5>
                                    <Badge variant="outline">{suggestion.format}</Badge>
                                    <div className="flex items-center gap-1">
                                      {suggestion.confidence >= 0.8 ? (
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                      ) : (
                                        <AlertCircle className="h-4 w-4 text-yellow-500" />
                                      )}
                                      <span className="text-xs text-muted-foreground">
                                        {Math.round(suggestion.confidence * 100)}% confidence
                                      </span>
                                    </div>
                                  </div>
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {suggestion.width} × {suggestion.height} • {suggestion.reasoning}
                                  </p>
                                </div>
                                <Button
                                  size="sm"
                                  onClick={() => createAdSpaceFromSuggestion(suggestion)}
                                >
                                  Create
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="ghost" className="text-xs font-bold uppercase tracking-widest" onClick={() => {
                    dispatch(setScanDialogOpen(false))
                    dispatch(clearScanResults())
                  }}>
                    Close
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={isCreateAdSpaceDialogOpen} onOpenChange={(open) => dispatch(setCreateAdSpaceDialogOpen(open))}>
              <DialogTrigger asChild>
                <Button size="lg" className="h-10 px-5 text-xs font-bold rounded-xl bg-brand hover:shadow-lg hover:shadow-brand/20 transition-all" disabled={!isVerified}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Ad Space
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[800px] w-[95vw] max-h-[90vh] overflow-y-auto rounded-3xl p-0 border-none bg-transparent shadow-2xl no-scrollbar">
                <div className="bg-background/95 backdrop-blur-xl border border-border/40 rounded-3xl overflow-hidden flex flex-col h-full">
                  <DialogHeader className="p-6 md:p-10 pb-6 border-b border-border/20 bg-muted/20">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1.5">
                        <DialogTitle className="text-2xl font-bold text-foreground">Create New Ad Space</DialogTitle>
                        <DialogDescription className="text-sm font-medium text-muted-foreground/80">
                          Add a precision-targeted ad unit to your property using IAB specifications.
                        </DialogDescription>
                      </div>
                      <div className="h-14 w-14 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                        <Plus className="h-7 w-7" />
                      </div>
                    </div>
                  </DialogHeader>

                  <div className="p-6 md:p-10 space-y-8 flex-1">
                    <div className="grid gap-8">
                      <div className="grid gap-3">
                        <Label htmlFor="name" className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest ml-1">Name</Label>
                        <Input
                          id="name"
                          placeholder="e.g., Global Header Leaderboard"
                          className="h-12 rounded-xl border-border/60 bg-background/50 focus:ring-brand/30 transition-all font-bold"
                          value={newAdSpace.name}
                          onChange={(e) => setNewAdSpace({ ...newAdSpace, name: e.target.value })}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div className="grid gap-3">
                          <Label htmlFor="format" className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest ml-1">Format</Label>
                          <Select
                            value={newAdSpace.format}
                            onValueChange={(value) => {
                              const format = value as AdFormat
                              setNewAdSpace({ ...newAdSpace, format })
                              setSelectedAdSize(undefined)
                            }}
                          >
                            <SelectTrigger className="h-12 rounded-xl border-border/60 bg-background/50 font-bold">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-border/40">
                              <SelectItem value="BANNER">Standard Banner</SelectItem>
                              <SelectItem value="VIDEO">Video Stream</SelectItem>
                              <SelectItem value="NATIVE">Native Integration</SelectItem>
                              <SelectItem value="POPUP">Direct Interaction</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid gap-3">
                          <Label htmlFor="placement" className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest ml-1">Placement</Label>
                          <Select
                            value={newAdSpace.placement}
                            onValueChange={(value) => setNewAdSpace({ ...newAdSpace, placement: value })}
                          >
                            <SelectTrigger className="h-12 rounded-xl border-border/60 bg-background/50 font-bold">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-border/40">
                              <SelectItem value="header">Global Header</SelectItem>
                              <SelectItem value="sidebar">Sidebar Column</SelectItem>
                              <SelectItem value="content">In-Content Feed</SelectItem>
                              <SelectItem value="footer">Global Footer</SelectItem>
                              <SelectItem value="mobile">Mobile Specific</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid gap-3">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest ml-1">Ad Size (IAB Standard)</Label>
                        <div className="bg-muted/30 p-4 rounded-2xl border border-border/40">
                          <AdSizeSelector
                            selectedSize={selectedAdSize}
                            onSizeSelect={(size) => {
                              setSelectedAdSize(size)
                              setNewAdSpace({
                                ...newAdSpace,
                                width: size.width,
                                height: size.height,
                                sizeType: size.name as AdSizeType,
                                category: size.category as AdCategory,
                                isResponsive: size.width === 0 && size.height === 0
                              })
                            }}
                            placement={newAdSpace.placement as any}
                          />
                        </div>
                      </div>

                      <div className="grid gap-3">
                        <Label htmlFor="position" className="text-[10px] font-black uppercase text-muted-foreground tracking-widest ml-1">Position Description</Label>
                        <Input
                          id="position"
                          placeholder="e.g., above navigation, below second paragraph"
                          className="h-12 rounded-xl border-border/60 bg-background/50 focus:ring-brand/30 transition-all font-medium"
                          value={newAdSpace.position}
                          onChange={(e) => setNewAdSpace({ ...newAdSpace, position: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <DialogFooter className="p-6 md:p-10 pt-0 bg-muted/10 border-t border-border/10">
                    <div className="flex w-full gap-4">
                      <Button
                        variant="ghost"
                        className="flex-1 h-12 rounded-xl font-bold text-muted-foreground"
                        onClick={() => dispatch(setCreateAdSpaceDialogOpen(false))}
                      >
                        Cancel
                      </Button>
                      <Button
                        className="flex-3 h-12 px-8 rounded-xl font-black uppercase text-[11px] tracking-widest bg-brand shadow-lg shadow-brand/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                        onClick={handleCreateAdSpace}
                      >
                        Create Ad Space
                      </Button>
                    </div>
                  </DialogFooter>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Global Stats Grid (Unified Style) */}
        <div className="grid gap-4 md:gap-6 grid-cols-2 md:grid-cols-4">
          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <Globe className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-black uppercase text-muted-foreground tracking-widest">Total Ad Spaces</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl md:text-2xl font-bold text-foreground">{adSpaces.length}</span>
                <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">Active</span>
              </div>
              <p className="text-[10px] text-muted-foreground font-medium truncate">Total placements</p>
            </div>
          </Card>

          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <Eye className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-black uppercase text-muted-foreground tracking-widest">Total Impressions</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">
                {formatNumber(adSpaces.reduce((sum: number, space: any) => sum + (space.impressions || 0), 0))}
              </span>
              <p className="text-[10px] text-muted-foreground font-medium truncate">Across all ad spaces</p>
            </div>
          </Card>

          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <MousePointer className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-black uppercase text-muted-foreground tracking-widest">Clicks</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">
                {formatNumber(adSpaces.reduce((sum: number, space: any) => sum + (space.clicks || 0), 0))}
              </span>
              <p className="text-[10px] text-muted-foreground font-medium truncate">Across all units</p>
            </div>
          </Card>

          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative col-span-2 md:col-span-1 border-brand/20 bg-brand/5">
            <div className="absolute top-0 right-0 p-3 opacity-[0.1] text-brand">
              <DollarSign className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-bold uppercase text-brand tracking-widest">Total Earnings</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">
                {formatCurrency(adSpaces.reduce((sum: number, space: any) => sum + (space.earnings || 0), 0))}
              </span>
              <p className="text-[10px] text-brand/60 font-medium truncate">From all ad spaces</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Domain Verification */}
      {!isVerified && (
        <DomainVerification />
      )}

      {/* Ad Spaces List - High Fidelity Redesign */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground tracking-tight">Your Ad Spaces</h2>
          <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest bg-muted/30 px-3 py-1 rounded-full border border-border/40">
            {adSpaces.length} Slots managed
          </div>
        </div>

        {adSpaces.length > 0 ? (
          <div className="grid gap-4 md:gap-5">
            {adSpaces.map((adSpace: any) => (
              <Card
                key={adSpace.id}
                className="overflow-hidden border-border/40 bg-background/40 backdrop-blur-sm rounded-2xl transition-all hover:border-brand/30 hover:shadow-xl hover:shadow-brand/5 group"
              >
                <div className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-start gap-5">
                    <div className="h-12 w-12 md:h-14 md:w-14 rounded-2xl border border-border/40 bg-background flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
                      {adSpace.format === 'VIDEO' ? <Eye className="h-6 w-6 text-brand" /> : <Scan className="h-6 w-6 text-brand" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-base md:text-lg text-foreground tracking-tight">{adSpace.name}</h3>
                        <Badge className={`${getFormatBadgeColor(adSpace.format)} border-none text-[9px] uppercase font-black px-2 py-0.5`}>
                          {adSpace.format}
                        </Badge>
                        {adSpace.isActive && (
                          <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_var(--emerald-500)]" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] md:text-xs text-muted-foreground font-medium uppercase tracking-tight">
                        <span className="flex items-center gap-1.5">
                          <Copy className="h-3 w-3" />
                          {adSpace.width > 0 ? `${adSpace.width}×${adSpace.height}` : 'Responsive'}
                        </span>
                        <span className="h-1 w-1 rounded-full bg-border" />
                        <span className="flex items-center gap-1.5 capitalize">
                          <Settings className="h-3 w-3" />
                          {adSpace.placement}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 flex-1 md:max-w-xl">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest">Impressions</span>
                      <span className="text-sm md:text-base font-bold text-foreground">{formatNumber(adSpace.impressions)}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest">CTR</span>
                      <span className="text-sm md:text-base font-bold text-foreground">{(adSpace.ctr || 0).toFixed(2)}%</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest">Status</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Switch
                          checked={adSpace.isActive}
                          onCheckedChange={(checked) => toggleAdSpaceStatus(adSpace.id, checked)}
                          className="scale-90 data-[state=checked]:bg-brand"
                        />
                        <span className={`text-[10px] font-black uppercase tracking-tighter ${adSpace.isActive ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                          {adSpace.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 bg-brand/[0.03] p-2 rounded-xl border border-brand/10">
                      <span className="text-[10px] font-black uppercase text-brand/70 tracking-widest">Earnings</span>
                      <span className="text-sm md:text-base font-black text-brand">{formatCurrency(adSpace.earnings || 0)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t md:border-t-0 md:border-l border-border/40 pt-4 md:pt-0 md:pl-6">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 rounded-xl hover:bg-brand/10 hover:text-brand transition-colors"
                      onClick={() => setSelectedAdSpaceForIntegration(adSpace)}
                      title="Show integration guide"
                    >
                      <Code className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-muted transition-colors" title="Edit">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-destructive/10 hover:text-destructive transition-colors" title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-20 flex flex-col items-center justify-center text-center bg-muted/10 rounded-3xl border border-dashed border-border/50">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-brand/30 blur-3xl rounded-full scale-150 opacity-20" />
              <img
                src="/dashboard_empty_state_illustration_1773046654383.png"
                alt="No Ad Spaces"
                className="h-40 md:h-52 w-auto object-contain relative z-10 brightness-[1.05]"
              />
            </div>
            <h3 className="text-xl font-bold text-foreground">No Inventory Found</h3>
            <p className="text-sm text-muted-foreground max-w-sm mt-2 font-medium">
              Ready to start earning? Create your first ad space or scan your website to get started.
            </p>
            <Button
              className="mt-8 rounded-xl font-bold uppercase text-[10px] tracking-widest px-8"
              onClick={() => dispatch(setCreateAdSpaceDialogOpen(true))}
            >
              Initialize First Unit
            </Button>
          </div>
        )}
      </div>

      {/* Integration Guide Dialog */}
      {apiKey && adSpaces.length > 0 && (
        <div className="mt-6">
          <IntegrationGuide
            adSpaces={adSpaces.map(space => ({
              id: space.id,
              name: space.name,
              format: space.format,
              width: space.width,
              height: space.height,
              position: space.position,
              sizeType: space.sizeType
            }))}
            apiKey={apiKey}
          />
        </div>
      )}
    </div>
  )
}
