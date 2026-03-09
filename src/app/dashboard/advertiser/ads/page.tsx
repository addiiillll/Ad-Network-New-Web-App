"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  ArrowUpRight,
  Target,
  Image as ImageIcon,
  Sparkles,
  Video,
  FileText,
  ExternalLink,
  Star,
  Plus,
  Eye,
  Search,
  Copy,
  MousePointer
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { AdFormat, Ad, Campaign, AdSizeType, AdCategory } from "@/lib/types"
import { AdSizeSelector } from "@/components/ui/ad-size-selector"
import { ImageUpload } from "@/components/ui/image-upload"
import { AdSize, formatAdSizeDisplay } from "@/lib/ad-sizes"

export default function AdsPage() {
  const [ads, setAds] = useState<Ad[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [filteredAds, setFilteredAds] = useState<Ad[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [formatFilter, setFormatFilter] = useState<string>("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newAd, setNewAd] = useState({
    campaignId: "",
    title: "",
    description: "",
    imageUrl: "",
    imagePublicId: "",
    videoUrl: "",
    clickUrl: "",
    format: "BANNER" as AdFormat,
    sizeType: undefined as AdSizeType | undefined,
    category: undefined as AdCategory | undefined,
    width: 728,
    height: 90,
    isResponsive: false,
    altText: "",
  })
  const [selectedAdSize, setSelectedAdSize] = useState<AdSize | undefined>()

  useEffect(() => {
    fetchAds()
    fetchCampaigns()
  }, [])

  useEffect(() => {
    filterAds()
  }, [ads, searchTerm, formatFilter])

  const fetchAds = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/advertiser/ads")
      if (!response.ok) throw new Error("Failed to fetch ads")
      const data = await response.json()
      setAds(data.ads || [])
    } catch (error) {
      console.error("Failed to fetch ads:", error)
      toast.error("Failed to load ads")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCampaigns = async () => {
    try {
      const response = await fetch("/api/advertiser/campaigns")
      if (!response.ok) throw new Error("Failed to fetch campaigns")
      const data = await response.json()
      setCampaigns(data.campaigns || [])
    } catch (error) {
      console.error("Failed to fetch campaigns:", error)
      toast.error("Failed to load campaigns")
    }
  }

  const filterAds = () => {
    let filtered = ads
    if (searchTerm) {
      filtered = filtered.filter(ad =>
        ad.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ad.campaignName && ad.campaignName.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }
    if (formatFilter !== "all") {
      filtered = filtered.filter(ad => ad.format === formatFilter)
    }
    setFilteredAds(filtered)
  }

  const handleCreateAd = async () => {
    try {
      if (!newAd.title || !newAd.clickUrl || !newAd.campaignId) {
        toast.error("Please fill in all required fields")
        return
      }
      if (!newAd.campaignId || newAd.campaignId === "no-campaigns" || !campaigns.find(c => c.id === newAd.campaignId)) {
        toast.error("Please select a valid campaign")
        return
      }
      if (newAd.format === "VIDEO" && !newAd.videoUrl) {
        toast.error("Video URL is required for video ads")
        return
      }
      if (newAd.format !== "VIDEO" && !newAd.imageUrl) {
        toast.error("Image URL is required for non-video ads")
        return
      }

      const adData = {
        ...newAd,
        imageUrl: newAd.imageUrl || undefined,
        videoUrl: newAd.videoUrl || undefined,
      }

      const response = await fetch("/api/advertiser/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to create ad")
      }

      await fetchAds()
      setIsCreateDialogOpen(false)
      setNewAd({
        campaignId: "",
        title: "",
        description: "",
        imageUrl: "",
        imagePublicId: "",
        videoUrl: "",
        clickUrl: "",
        format: "BANNER",
        sizeType: undefined,
        category: undefined,
        width: 728,
        height: 90,
        isResponsive: false,
        altText: "",
      })
      setSelectedAdSize(undefined)
      toast.success("Ad created successfully!")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create ad")
    }
  }

  const toggleAdStatus = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/advertiser/ads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to update ad status")
      }

      const data = await response.json()
      setAds(ads.map(ad =>
        ad.id === id ? { ...ad, isActive: data.ad?.isActive ?? isActive } : ad
      ))
      toast.success(`Ad ${isActive ? "activated" : "deactivated"} successfully!`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update ad")
    }
  }

  const duplicateAd = async (ad: Ad) => {
    const duplicated: Ad = {
      ...ad,
      id: Date.now().toString(),
      title: `${ad.title} (Copy)`,
      isActive: false,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      createdAt: new Date(),
    }
    setAds([duplicated, ...ads])
    toast.success("Ad duplicated successfully!")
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

  const getFormatIcon = (format: AdFormat) => {
    switch (format) {
      case "BANNER": return <ImageIcon className="h-4 w-4" />
      case "VIDEO": return <Video className="h-4 w-4" />
      case "NATIVE": return <FileText className="h-4 w-4" />
      case "POPUP": return <ExternalLink className="h-4 w-4" />
      default: return <ImageIcon className="h-4 w-4" />
    }
  }

  const getFormatBadge = (format: AdFormat) => {
    const variants = {
      BANNER: "bg-blue-500/10 text-blue-500",
      VIDEO: "bg-indigo-500/10 text-indigo-500",
      NATIVE: "bg-emerald-500/10 text-emerald-500",
      POPUP: "bg-amber-500/10 text-amber-500",
    }
    return (
      <Badge className={`${variants[format]} border-none font-bold text-[9px] tracking-widest px-2 py-0.5`}>
        {format}
      </Badge>
    )
  }

  return (
    <div className="flex-1 space-y-8 p-0">
      {/* ── Header Section ────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Creative Engine</h1>
              <div className="h-5 w-px bg-border/60 hidden sm:block" />
              <p className="text-xs font-bold text-brand uppercase tracking-[0.2em] hidden sm:block">Gallery</p>
            </div>
            <p className="text-muted-foreground text-xs md:text-sm font-medium">
              Developing {ads.length} high-impact visual assets for distribution.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="h-11 px-6 rounded-2xl bg-brand font-bold uppercase text-xs tracking-widest shadow-xl shadow-brand/20 hover:scale-[1.02] transition-all border-none">
                  <Plus className="mr-2 h-4 w-4" />
                  New Creative
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto rounded-3xl border-border/40 bg-card/95 backdrop-blur-xl">
                <DialogHeader className="space-y-2">
                  <DialogTitle className="text-xl font-bold text-foreground">Design New Creative</DialogTitle>
                  <DialogDescription className="text-sm font-medium text-muted-foreground">
                    Deploy industry-standard IAB assets tailored for maximum conversion.
                  </DialogDescription>
                </DialogHeader>

                <div className="grid gap-6 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Directive (Campaign)</Label>
                      <Select
                        value={newAd.campaignId}
                        onValueChange={(value) => setNewAd({ ...newAd, campaignId: value })}
                      >
                        <SelectTrigger className="h-11 bg-background/50 border-border/40 rounded-xl focus:ring-0">
                          <SelectValue placeholder="Select Campaign" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {campaigns.map((c) => (
                            <SelectItem key={c.id} value={c.id} className="text-xs font-medium">{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Format Protocol</Label>
                      <Select
                        value={newAd.format}
                        onValueChange={(v) => {
                          const format = v as AdFormat
                          setNewAd({ ...newAd, format })
                          setSelectedAdSize(undefined)
                        }}
                      >
                        <SelectTrigger className="h-11 bg-background/50 border-border/40 rounded-xl focus:ring-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="BANNER" className="text-xs font-medium">Banner Display</SelectItem>
                          <SelectItem value="VIDEO" className="text-xs font-medium">Video Motion</SelectItem>
                          <SelectItem value="NATIVE" className="text-xs font-medium">Native Context</SelectItem>
                          <SelectItem value="POPUP" className="text-xs font-medium">Modal Popup</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Asset Identity (Title)</Label>
                    <Input
                      placeholder="Creative name..."
                      value={newAd.title}
                      onChange={(e) => setNewAd({ ...newAd, title: e.target.value })}
                      className="h-11 bg-background/50 border-border/40 rounded-xl focus:ring-0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Dimensional Standards (Size)</Label>
                    <AdSizeSelector
                      selectedSize={selectedAdSize}
                      onSizeSelect={(size) => {
                        setSelectedAdSize(size)
                        setNewAd({
                          ...newAd,
                          width: size.width,
                          height: size.height,
                          sizeType: size.name as AdSizeType,
                          category: size.category as AdCategory,
                          isResponsive: size.width === 0 && size.height === 0
                        })
                      }}
                    />
                  </div>

                  {newAd.format !== "VIDEO" && selectedAdSize && (
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Visual Asset Payload</Label>
                      <ImageUpload
                        sizeType={selectedAdSize.name as AdSizeType}
                        onUploadSuccess={(url, publicId) => setNewAd({ ...newAd, imageUrl: url, imagePublicId: publicId })}
                        onUploadError={(e) => toast.error(e)}
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Navigation Target (Click URL)</Label>
                    <Input
                      type="url"
                      placeholder="https://action-target.com"
                      value={newAd.clickUrl}
                      onChange={(e) => setNewAd({ ...newAd, clickUrl: e.target.value })}
                      className="h-11 bg-background/50 border-border/40 rounded-xl focus:ring-0"
                    />
                  </div>
                </div>

                <DialogFooter className="pt-4 border-t border-border/10">
                  <Button
                    onClick={handleCreateAd}
                    className="w-full h-12 rounded-xl bg-brand font-bold uppercase text-xs tracking-widest shadow-xl shadow-brand/20 border-none"
                  >
                    Deploy Creative
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </motion.div>

      {/* ── Filter Bar ────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="border-border/40 bg-card/40 backdrop-blur-md rounded-3xl p-4 md:p-6 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full md:w-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
              <Input
                placeholder="Synchronize with creative ID or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 h-12 bg-background/50 border-border/40 rounded-2xl text-sm focus:ring-0 focus:border-brand/40 placeholder:text-muted-foreground/40 transition-all font-medium"
              />
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <Select value={formatFilter} onValueChange={setFormatFilter}>
                <SelectTrigger className="w-full md:w-[180px] h-12 bg-background/50 border-border/40 rounded-2xl text-xs font-bold uppercase tracking-widest hover:border-brand/30 transition-all">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-brand" />
                    <SelectValue placeholder="Format" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl">
                  <SelectItem value="all" className="text-xs font-bold uppercase tracking-widest">All Layouts</SelectItem>
                  <SelectItem value="BANNER" className="text-xs font-bold uppercase tracking-widest">Banners</SelectItem>
                  <SelectItem value="VIDEO" className="text-xs font-bold uppercase tracking-widest">Videos</SelectItem>
                  <SelectItem value="NATIVE" className="text-xs font-bold uppercase tracking-widest">Native</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ── Creatives Grid ────────────────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filteredAds.map((ad, i) => (
            <motion.div
              key={ad.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="group"
            >
              <Card className="h-full overflow-hidden border-border/40 bg-card/40 backdrop-blur-sm rounded-3xl transition-all duration-300 hover:border-brand/40 hover:shadow-2xl hover:shadow-brand/5">
                <div className="aspect-[16/10] relative bg-muted/20 overflow-hidden">
                  {ad.imageUrl ? (
                    <img
                      src={ad.imageUrl}
                      alt={ad.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  ) : ad.videoUrl ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-indigo-500/5">
                      <div className="h-12 w-12 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                        <Video className="h-6 w-6" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-500/60">Motion Payload</span>
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted/40 text-muted-foreground/20">
                      <ImageIcon className="h-16 w-16" />
                    </div>
                  )}
                  <div className="absolute top-4 left-4">
                    {getFormatBadge(ad.format)}
                  </div>
                  <div className="absolute top-4 right-4 h-8 w-8 rounded-full bg-background/80 backdrop-blur-md flex items-center justify-center border border-border/20">
                    <Switch
                      checked={ad.isActive}
                      onCheckedChange={(c) => toggleAdStatus(ad.id, c)}
                      className="scale-75 data-[state=checked]:bg-brand"
                    />
                  </div>
                </div>

                <div className="p-5 md:p-6 space-y-5">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-foreground leading-tight group-hover:text-brand transition-colors line-clamp-1">{ad.title}</h3>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                      <Target className="h-3 w-3 text-brand/40" />
                      {ad.campaignName}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-2xl bg-muted/20 border border-border/10 space-y-0.5">
                      <p className="text-[9px] font-bold text-muted-foreground/60 uppercase">Market Reach</p>
                      <p className="text-sm font-bold text-foreground">{formatNumber(ad.impressions || 0)}</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-muted/20 border border-border/10 space-y-0.5">
                      <p className="text-[9px] font-bold text-muted-foreground/60 uppercase">Engagement</p>
                      <p className="text-sm font-bold text-foreground">{formatNumber(ad.clicks || 0)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-border/10">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase text-brand/80 px-2 py-1 bg-brand/5 rounded-lg border border-brand/10 tracking-widest leading-none">
                        {(ad.ctr || 0).toFixed(2)}% CTR
                      </span>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-brand/10 hover:text-brand transition-all border-none">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-rose-500/10 hover:text-rose-500 transition-all border-none" onClick={() => duplicateAd(ad)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* ── Summary Hub ────────────────────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-4 pt-4">
        {[
          { label: "Asset Volume", value: ads.length, sub: "Creatives Registered", icon: ImageIcon },
          { label: "Network Sightings", value: formatNumber(ads.reduce((s, a) => s + (a.impressions || 0), 0)), sub: "Impressions Logged", icon: Eye },
          { label: "Signal Activity", value: formatNumber(ads.reduce((s, a) => s + (a.clicks || 0), 0)), sub: "Click Conversions", icon: MousePointer },
          { label: "Directive Conversions", value: ads.reduce((s, a) => s + (a.conversions || 0), 0), sub: "Total Success Signals", icon: Star }
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + (i * 0.05) }}
          >
            <Card className="border-border/40 bg-card/40 backdrop-blur-md rounded-2xl p-5 border-none shadow-sm">
              <div className="flex items-center justify-between mb-3 border-none">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{s.label}</p>
                <s.icon className="h-3.5 w-3.5 text-brand/60" />
              </div>
              <div className="space-y-0.5 border-none">
                <h3 className="text-xl md:text-2xl font-bold text-foreground tracking-tight leading-none">{s.value}</h3>
                <p className="text-[9px] font-medium text-muted-foreground uppercase">{s.sub}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
