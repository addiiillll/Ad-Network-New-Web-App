"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Switch } from "@/components/ui/switch"
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  MousePointer,
  IndianRupee,
  Globe,
  Code,
  Scan,
  CheckCircle,
  AlertCircle,
} from "lucide-react"
import { toast } from "sonner"
import { AdFormat, AdSizeType, AdCategory } from "@prisma/client"
import { AdSizeSelector } from "@/components/ui/ad-size-selector"
import { AdSize } from "@/lib/ad-sizes"
import { useAppDispatch, useAppSelector } from "@/lib/store"
import {
  fetchAdSpaces,
  createAdSpace,
  updateAdSpace,
  deleteAdSpace,
  scanWebsite,
  clearError,
  clearScanResults,
} from "@/store/slices/adSpacesSlice"
import { setCreateAdSpaceDialogOpen, setScanDialogOpen } from "@/store/slices/uiSlice"
import DomainVerification from "@/components/publisher/domain-verification"
import IntegrationGuide from "@/components/publisher/IntegrationGuide"

const formatLabels: Record<string, string> = {
  BANNER: "Banner",
  VIDEO: "Video",
  NATIVE: "Native",
  POPUP: "Pop-up",
}

const dialogInput = "h-12 rounded-xl border-border bg-background/40 px-4 backdrop-blur"

export default function AdSpacesPage() {
  const dispatch = useAppDispatch()
  const { adSpaces, isScanning, scanResults, error } = useAppSelector((state) => state.adSpaces)
  const { isCreateAdSpaceDialogOpen, isScanDialogOpen } = useAppSelector((state) => state.ui)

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
  const [editingId, setEditingId] = useState<string | null>(null)
  const [apiKey, setApiKey] = useState("")

  useEffect(() => {
    const checkVerification = async () => {
      try {
        const response = await fetch("/api/publisher/domain-verification")
        if (response.ok) {
          const data = await response.json()
          setIsVerified(data.isVerified)
        }
      } catch (error) {
        console.error("Failed to check verification:", error)
      }
    }
    checkVerification()
  }, [])

  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const response = await fetch("/api/publisher/api-keys")
        if (response.ok) {
          const data = await response.json()
          setApiKey(data.credentials?.apiKey || "")
        }
      } catch (error) {
        console.error("Failed to fetch API key:", error)
      }
    }
    if (isVerified) fetchApiKey()
  }, [isVerified])

  useEffect(() => {
    dispatch(fetchAdSpaces())
  }, [dispatch])

  useEffect(() => {
    if (error) {
      toast.error(error)
      dispatch(clearError())
    }
  }, [error, dispatch])

  const resetForm = () => {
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
    setEditingId(null)
  }

  const openEdit = (adSpace: any) => {
    setEditingId(adSpace.id)
    setNewAdSpace({
      name: adSpace.name || "",
      format: adSpace.format || "BANNER",
      sizeType: adSpace.sizeType,
      category: adSpace.category,
      width: adSpace.width ?? 728,
      height: adSpace.height ?? 90,
      position: adSpace.position || "",
      placement: adSpace.placement || "header",
      isResponsive: adSpace.isResponsive ?? false,
    })
    setSelectedAdSize(undefined)
    dispatch(setCreateAdSpaceDialogOpen(true))
  }

  const handleSubmit = async () => {
    if (!newAdSpace.name || !newAdSpace.position) {
      toast.error("Please fill in all required fields")
      return
    }
    try {
      if (editingId) {
        const result = await dispatch(updateAdSpace({ id: editingId, updates: { ...newAdSpace } }))
        if (updateAdSpace.fulfilled.match(result)) {
          dispatch(setCreateAdSpaceDialogOpen(false))
          resetForm()
          toast.success("Ad space updated")
        }
      } else {
        const result = await dispatch(createAdSpace({ ...newAdSpace, isActive: true }))
        if (createAdSpace.fulfilled.match(result)) {
          dispatch(setCreateAdSpaceDialogOpen(false))
          resetForm()
          toast.success("Ad space created")
        }
      }
    } catch (error) {
      console.error("Failed to save ad space:", error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const result = await dispatch(deleteAdSpace(id))
      if (deleteAdSpace.fulfilled.match(result)) toast.success("Ad space deleted")
    } catch (error) {
      console.error("Failed to delete ad space:", error)
    }
  }

  const toggleAdSpaceStatus = async (id: string, isActive: boolean) => {
    try {
      const result = await dispatch(updateAdSpace({ id, updates: { isActive } }))
      if (updateAdSpace.fulfilled.match(result)) {
        toast.success(`Ad space ${isActive ? "activated" : "deactivated"}`)
      }
    } catch (error) {
      console.error("Failed to update ad space:", error)
    }
  }

  const handleScanWebsite = async (autoCreate = false) => {
    try {
      const profileResponse = await fetch("/api/publisher/dashboard")
      if (!profileResponse.ok) throw new Error("Failed to get publisher profile")
      const profileData = await profileResponse.json()
      const websiteUrl = profileData.profile?.websiteUrl
      if (!websiteUrl) throw new Error("No website URL found in your profile")
      const result = await dispatch(scanWebsite({ url: websiteUrl, autoCreate }))
      if (scanWebsite.fulfilled.match(result)) {
        if (autoCreate && result.payload.autoCreated > 0) {
          toast.success(`Created ${result.payload.autoCreated} ad spaces`)
          dispatch(setScanDialogOpen(false))
        } else {
          toast.success("Website scanned")
        }
      }
    } catch (error) {
      console.error("Failed to scan website:", error)
      toast.error(error instanceof Error ? error.message : "Failed to scan website")
    }
  }

  const createAdSpaceFromSuggestion = async (suggestion: any) => {
    try {
      const result = await dispatch(
        createAdSpace({
          name: suggestion.name,
          format: suggestion.format,
          width: suggestion.width,
          height: suggestion.height,
          position: suggestion.position,
          isResponsive: false,
          isActive: true,
        })
      )
      if (createAdSpace.fulfilled.match(result)) toast.success(`Created: ${suggestion.name}`)
    } catch (error) {
      console.error("Failed to create ad space from suggestion:", error)
    }
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount)
  const formatNumber = (num: number) => new Intl.NumberFormat("en-US").format(num)

  const totalImpressions = adSpaces.reduce((sum: number, s: any) => sum + (s.impressions || 0), 0)
  const totalClicks = adSpaces.reduce((sum: number, s: any) => sum + (s.clicks || 0), 0)
  const totalEarnings = adSpaces.reduce((sum: number, s: any) => sum + (s.earnings || 0), 0)

  const stats = [
    { label: "Ad spaces", value: formatNumber(adSpaces.length), icon: Globe },
    { label: "Impressions", value: formatNumber(totalImpressions), icon: Eye },
    { label: "Clicks", value: formatNumber(totalClicks), icon: MousePointer },
    { label: "Earnings", value: formatCurrency(totalEarnings), icon: IndianRupee },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Publisher · Ad spaces</span>
          <h1 className="mt-2.5 font-display text-3xl font-medium tracking-tight text-primary-text md:text-4xl">
            Ad spaces
          </h1>
          <p className="mt-1.5 text-sm text-secondary-text">
            Manage your inventory and optimize placements for revenue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Scan dialog */}
          <Dialog open={isScanDialogOpen} onOpenChange={(open) => dispatch(setScanDialogOpen(open))}>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={!isVerified} className="h-10 rounded-full border-border px-4 text-sm font-medium">
                <Scan className="size-4" />
                Scan website
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle className="font-display text-xl font-medium">Scan your website</DialogTitle>
                <DialogDescription>
                  Analyze your site to discover optimal ad placements automatically.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                {!scanResults ? (
                  <div className="rounded-2xl border border-dashed border-border bg-surface-secondary/30 px-6 py-12 text-center">
                    <Scan className="mx-auto size-10 text-brand" />
                    <p className="mx-auto mt-4 max-w-xs text-sm text-secondary-text">
                      We&apos;ll identify the best-performing spots based on IAB standards.
                    </p>
                    <div className="mt-6 flex justify-center gap-2">
                      <Button onClick={() => handleScanWebsite(false)} disabled={isScanning} className="h-10 rounded-full px-5 text-sm font-semibold">
                        {isScanning ? "Scanning…" : "Scan & preview"}
                      </Button>
                      <Button onClick={() => handleScanWebsite(true)} disabled={isScanning} variant="outline" className="h-10 rounded-full border-border px-5 text-sm font-medium">
                        {isScanning ? "Scanning…" : "Scan & auto-create"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-border p-4">
                      <p className="eyebrow">Website analysis</p>
                      <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-text">Title</span>
                          <p className="font-medium text-primary-text">{scanResults.websiteInfo?.title}</p>
                        </div>
                        <div>
                          <span className="text-muted-text">Mobile responsive</span>
                          <p className="font-medium text-primary-text">{scanResults.websiteInfo?.mobileResponsive ? "Yes" : "No"}</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="eyebrow">Suggested ad spaces ({scanResults.suggestions?.length || 0})</p>
                      <div className="mt-3 max-h-60 space-y-2 overflow-y-auto">
                        {scanResults.suggestions?.map((suggestion: any, index: number) => (
                          <div key={index} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h5 className="truncate text-sm font-medium text-primary-text">{suggestion.name}</h5>
                                <span className="rounded-full border border-border bg-surface-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-text">
                                  {formatLabels[suggestion.format] || suggestion.format}
                                </span>
                                {suggestion.confidence >= 0.8 ? (
                                  <CheckCircle className="size-4 text-brand" />
                                ) : (
                                  <AlertCircle className="size-4 text-warning" />
                                )}
                              </div>
                              <p className="mt-1 text-xs text-muted-text">
                                {suggestion.width} × {suggestion.height} · {suggestion.reasoning}
                              </p>
                            </div>
                            <Button size="sm" onClick={() => createAdSpaceFromSuggestion(suggestion)} className="h-8 shrink-0 rounded-full px-4 text-xs font-semibold">
                              Create
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="ghost"
                  onClick={() => {
                    dispatch(setScanDialogOpen(false))
                    dispatch(clearScanResults())
                  }}
                  className="rounded-full text-sm font-medium"
                >
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Create dialog */}
          <Dialog
            open={isCreateAdSpaceDialogOpen}
            onOpenChange={(open) => {
              dispatch(setCreateAdSpaceDialogOpen(open))
              if (!open) resetForm()
            }}
          >
            <DialogTrigger asChild>
              <Button disabled={!isVerified} onClick={resetForm} className="h-10 rounded-full px-5 text-sm font-semibold">
                <Plus className="size-4" />
                New ad space
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-[720px]">
              <DialogHeader>
                <DialogTitle className="font-display text-xl font-medium">
                  {editingId ? "Edit ad space" : "Create ad space"}
                </DialogTitle>
                <DialogDescription>
                  {editingId ? "Update this ad unit's details." : "Add an ad unit to your site using IAB standard sizes."}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 py-2">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium text-primary-text">Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g. Header leaderboard"
                    className={dialogInput}
                    value={newAdSpace.name}
                    onChange={(e) => setNewAdSpace({ ...newAdSpace, name: e.target.value })}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-primary-text">Format</Label>
                    <Select
                      value={newAdSpace.format}
                      onValueChange={(value) => {
                        setNewAdSpace({ ...newAdSpace, format: value as AdFormat })
                        setSelectedAdSize(undefined)
                      }}
                    >
                      <SelectTrigger className="h-12 rounded-xl border-border bg-background/40 backdrop-blur">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="BANNER">Banner</SelectItem>
                        <SelectItem value="VIDEO">Video</SelectItem>
                        <SelectItem value="NATIVE">Native</SelectItem>
                        <SelectItem value="POPUP">Pop-up</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-primary-text">Placement</Label>
                    <Select value={newAdSpace.placement} onValueChange={(value) => setNewAdSpace({ ...newAdSpace, placement: value })}>
                      <SelectTrigger className="h-12 rounded-xl border-border bg-background/40 backdrop-blur">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="header">Header</SelectItem>
                        <SelectItem value="sidebar">Sidebar</SelectItem>
                        <SelectItem value="content">In-content</SelectItem>
                        <SelectItem value="footer">Footer</SelectItem>
                        <SelectItem value="mobile">Mobile</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-primary-text">Ad size (IAB standard)</Label>
                  <div className="rounded-xl border border-border bg-surface-secondary/30 p-4">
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
                          isResponsive: size.width === 0 && size.height === 0,
                        })
                      }}
                      placement={newAdSpace.placement as any}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="position" className="text-sm font-medium text-primary-text">Position description</Label>
                  <Input
                    id="position"
                    placeholder="e.g. above navigation, below second paragraph"
                    className={dialogInput}
                    value={newAdSpace.position}
                    onChange={(e) => setNewAdSpace({ ...newAdSpace, position: e.target.value })}
                  />
                </div>
              </div>

              <DialogFooter className="gap-2 sm:gap-2">
                <Button variant="ghost" className="rounded-full text-sm font-medium" onClick={() => dispatch(setCreateAdSpaceDialogOpen(false))}>
                  Cancel
                </Button>
                <Button className="h-11 rounded-full px-6 text-sm font-semibold" onClick={handleSubmit}>
                  {editingId ? "Save changes" : "Create ad space"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="rounded-2xl border border-border bg-surface p-6 transition-colors duration-200 hover:border-brand/40">
              <div className="flex items-center justify-between">
                <span className="eyebrow">{item.label}</span>
                <Icon className="size-4 text-muted-text" />
              </div>
              <p className="mt-5 font-display text-2xl font-semibold tracking-tight text-primary-text md:text-3xl">
                {item.value}
              </p>
            </div>
          )
        })}
      </div>

      {!isVerified ? <DomainVerification /> : null}

      {/* List */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-medium text-primary-text">Your ad spaces</h2>
          <span className="rounded-full border border-border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-text">
            {adSpaces.length} managed
          </span>
        </div>

        {adSpaces.length > 0 ? (
          <div className="space-y-4">
            {adSpaces.map((adSpace: any) => (
              <div key={adSpace.id} className="rounded-2xl border border-border bg-surface p-5 transition-colors duration-200 hover:border-brand/40 md:p-6">
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-brand">
                      {adSpace.format === "VIDEO" ? <Eye className="size-5" /> : <Scan className="size-5" />}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-medium text-primary-text md:text-lg">{adSpace.name}</h3>
                        <span className="rounded-full border border-border bg-surface-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-text">
                          {formatLabels[adSpace.format] || adSpace.format}
                        </span>
                        {adSpace.isActive ? <span className="size-1.5 rounded-full bg-brand" /> : null}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-text">
                        <span>{adSpace.width > 0 ? `${adSpace.width}×${adSpace.height}` : "Responsive"}</span>
                        <span className="size-1 rounded-full bg-border" />
                        <span className="capitalize">{adSpace.placement}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-x-8 gap-y-4 md:grid-cols-4 md:flex-1 md:max-w-xl">
                    <div>
                      <span className="eyebrow">Impressions</span>
                      <p className="mt-1 text-base font-semibold text-primary-text">{formatNumber(adSpace.impressions)}</p>
                    </div>
                    <div>
                      <span className="eyebrow">CTR</span>
                      <p className="mt-1 text-base font-semibold text-primary-text">{(adSpace.ctr || 0).toFixed(2)}%</p>
                    </div>
                    <div>
                      <span className="eyebrow">Status</span>
                      <div className="mt-1.5 flex items-center gap-2">
                        <Switch
                          checked={adSpace.isActive}
                          onCheckedChange={(checked) => toggleAdSpaceStatus(adSpace.id, checked)}
                          className="data-[state=checked]:bg-brand"
                        />
                        <span className={adSpace.isActive ? "text-xs font-medium text-brand" : "text-xs font-medium text-muted-text"}>
                          {adSpace.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                    <div>
                      <span className="eyebrow">Earnings</span>
                      <p className="mt-1 text-base font-semibold text-brand">{formatCurrency(adSpace.earnings || 0)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 border-t border-border pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-9 rounded-lg"
                      title="Integration code"
                      disabled={!apiKey}
                      onClick={() =>
                        document.getElementById("integration-guide")?.scrollIntoView({ behavior: "smooth" })
                      }
                    >
                      <Code className="size-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-9 rounded-lg" title="Edit" onClick={() => openEdit(adSpace)}>
                      <Edit className="size-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-9 rounded-lg text-muted-text hover:text-danger" title="Delete">
                          <Trash2 className="size-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-2xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="font-display text-xl font-medium">Delete ad space?</AlertDialogTitle>
                          <AlertDialogDescription>
                            “{adSpace.name}” will be permanently removed and stop serving ads. This can&apos;t be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(adSpace.id)}
                            className="rounded-full bg-danger text-white hover:bg-danger/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-20 text-center">
            <span className="eyebrow">No ad spaces yet</span>
            <p className="mt-3 max-w-sm text-sm leading-6 text-secondary-text">
              Create your first ad space, or scan your website to discover placements automatically.
            </p>
            <Button className="mt-6 h-11 rounded-full px-6 text-sm font-semibold" disabled={!isVerified} onClick={() => dispatch(setCreateAdSpaceDialogOpen(true))}>
              <Plus className="size-4" />
              Create ad space
            </Button>
            {!isVerified ? (
              <p className="mt-3 text-xs text-muted-text">Verify your domain first to create ad spaces.</p>
            ) : null}
          </div>
        )}
      </div>

      {/* Integration guide */}
      {apiKey && adSpaces.length > 0 ? (
        <div id="integration-guide" className="scroll-mt-24">
          <IntegrationGuide
            adSpaces={adSpaces.map((space) => ({
              id: space.id,
              name: space.name,
              format: space.format,
              width: space.width,
              height: space.height,
              position: space.position,
              sizeType: space.sizeType,
            }))}
            apiKey={apiKey}
          />
        </div>
      ) : null}
    </div>
  )
}
