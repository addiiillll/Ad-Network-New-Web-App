"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  IAB_AD_SIZES, 
  POPULAR_AD_SIZES, 
  MOBILE_AD_SIZES, 
  DESKTOP_AD_SIZES,
  AdSize, 
  AdCategory,
  getAdSizesByCategory,
  formatAdSizeDisplay,
  getRecommendedSizes
} from "@/lib/ad-sizes"
import { AdSizeType } from "@/lib/types"
import { Monitor, Smartphone } from "lucide-react"

interface AdSizeSelectorProps {
  selectedSize?: AdSize
  onSizeSelect: (size: AdSize) => void
  placement?: 'header' | 'sidebar' | 'content' | 'footer' | 'mobile'
  showCustomSize?: boolean
}

export function AdSizeSelector({ 
  selectedSize, 
  onSizeSelect, 
  placement,
  showCustomSize = true 
}: AdSizeSelectorProps) {
  const [customWidth, setCustomWidth] = useState("")
  const [customHeight, setCustomHeight] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<AdCategory | "ALL">("ALL")

  const recommendedSizes = placement ? getRecommendedSizes(placement) : POPULAR_AD_SIZES
  
  const filteredSizes = selectedCategory === "ALL" 
    ? IAB_AD_SIZES 
    : getAdSizesByCategory(selectedCategory)

  const handleCustomSize = () => {
    if (customWidth && customHeight) {
      const width = parseInt(customWidth)
      const height = parseInt(customHeight)
      
      const customSize: AdSize = {
        id: 'custom',
        name: 'CUSTOM',
        displayName: 'Custom Size',
        width,
        height,
        category: AdCategory.BANNER,
        description: `Custom ${width}×${height} ad size`,
        isPopular: false,
        isMobile: width <= 320,
        aspectRatio: `${(width/height).toFixed(2)}:1`
      }
      
      onSizeSelect(customSize)
    }
  }

  const SizeCard = ({ size }: { size: AdSize }) => {
    const isSelected = selectedSize?.id === size.id
    const isFixed = size.width > 0
    // Every shape is drawn at the same scale, so sizes can be compared by eye
    const scale = isFixed ? Math.min(0.2, 160 / size.width, 72 / size.height) : 0

    return (
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSizeSelect(size)}
        className={`flex flex-col justify-between gap-4 rounded-lg border p-4 text-left transition-colors ${
          isSelected ? "border-brand bg-surface-secondary" : "border-border bg-surface hover:border-brand/50"
        }`}
      >
        <span className="flex h-[72px] items-end">
          {isFixed ? (
            <span
              aria-hidden
              className={`block rounded-[2px] border ${isSelected ? "border-mark bg-open" : "border-border bg-surface-secondary"}`}
              style={{ width: size.width * scale, height: Math.max(size.height * scale, 6) }}
            />
          ) : (
            <span className="text-xs text-muted-text">Fits the space</span>
          )}
        </span>
        <span>
          <span className="block text-sm font-semibold text-primary-text">{size.displayName}</span>
          <span className="mt-0.5 block text-xs text-muted-text">
            {isFixed ? `${size.width} × ${size.height}` : size.aspectRatio}
            {size.isMobile ? ", for phones" : ""}
          </span>
        </span>
      </button>
    )
  }

  return (
    <div className="space-y-4">
      <Tabs defaultValue="recommended" className="w-full">
        <TabsList>
          <TabsTrigger value="recommended">Recommended</TabsTrigger>
          <TabsTrigger value="popular">Popular</TabsTrigger>
          <TabsTrigger value="all">All sizes</TabsTrigger>
          {showCustomSize && <TabsTrigger value="custom">Custom</TabsTrigger>}
        </TabsList>

        <TabsContent value="recommended" className="space-y-4">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
            {recommendedSizes.map((size) => (
              <SizeCard key={size.id} size={size} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="popular" className="space-y-4">
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Monitor className="w-4 h-4" />
                Desktop
              </h4>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
                {DESKTOP_AD_SIZES.filter(size => size.isPopular).map((size) => (
                  <SizeCard key={size.id} size={size} />
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                Phones
              </h4>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
                {MOBILE_AD_SIZES.filter(size => size.isPopular).map((size) => (
                  <SizeCard key={size.id} size={size} />
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <div className="flex items-center gap-4">
            <Label htmlFor="category">Show</Label>
            <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as AdCategory | "ALL")}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All kinds</SelectItem>
                <SelectItem value={AdCategory.BANNER}>Banners</SelectItem>
                <SelectItem value={AdCategory.RECTANGLE}>Rectangles</SelectItem>
                <SelectItem value={AdCategory.SKYSCRAPER}>Skyscrapers</SelectItem>
                <SelectItem value={AdCategory.MOBILE}>Mobile</SelectItem>
                <SelectItem value={AdCategory.VIDEO}>Video</SelectItem>
                <SelectItem value={AdCategory.RICH_MEDIA}>Rich media</SelectItem>
                <SelectItem value={AdCategory.NATIVE}>Native</SelectItem>
                <SelectItem value={AdCategory.POPUP}>Popup</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
            {filteredSizes.map((size) => (
              <SizeCard key={size.id} size={size} />
            ))}
          </div>
        </TabsContent>

        {showCustomSize && (
          <TabsContent value="custom" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Custom size</CardTitle>
                <CardDescription>
                  Advertisers mostly make ads in standard sizes, so a custom size may be harder to fill.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="width">Width (px)</Label>
                    <Input
                      id="width"
                      type="number"
                      placeholder="300"
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="height">Height (px)</Label>
                    <Input
                      id="height"
                      type="number"
                      placeholder="250"
                      value={customHeight}
                      onChange={(e) => setCustomHeight(e.target.value)}
                    />
                  </div>
                </div>
                
                {customWidth && customHeight && (
                  <div className="p-4 border rounded-lg bg-muted">
                    <div className="text-sm font-medium mb-2">Preview:</div>
                    <div 
                      className="border-2 border-dashed border-border bg-surface flex items-center justify-center text-sm text-secondary-text"
                      style={{
                        width: Math.min(parseInt(customWidth) / 2, 200),
                        height: Math.min(parseInt(customHeight) / 2, 100),
                        minHeight: 30
                      }}
                    >
                      {customWidth}×{customHeight}
                    </div>
                  </div>
                )}
                
                <Button 
                  onClick={handleCustomSize}
                  disabled={!customWidth || !customHeight}
                  className="w-full"
                >
                  Use this size
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {selectedSize && (
        <Card className="bg-surface-secondary py-4">
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{formatAdSizeDisplay(selectedSize)}</div>
                <div className="text-sm text-muted-foreground">{selectedSize.description}</div>
              </div>
              <Badge variant="outline">Selected</Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}