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
import { Monitor, Smartphone, Star, Zap } from "lucide-react"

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

  const SizeCard = ({ size, isRecommended = false }: { size: AdSize, isRecommended?: boolean }) => (
    <Card 
      className={`cursor-pointer transition-all hover:shadow-md ${
        selectedSize?.id === size.id ? 'ring-2 ring-primary' : ''
      }`}
      onClick={() => onSizeSelect(size)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{size.displayName}</CardTitle>
          <div className="flex gap-1">
            {size.isPopular && <Badge variant="secondary" className="text-xs"><Star className="w-3 h-3 mr-1" />Popular</Badge>}
            {isRecommended && <Badge variant="default" className="text-xs"><Zap className="w-3 h-3 mr-1" />Recommended</Badge>}
            {size.isMobile && <Badge variant="outline" className="text-xs"><Smartphone className="w-3 h-3 mr-1" />Mobile</Badge>}
          </div>
        </div>
        <CardDescription className="text-xs">
          {size.width > 0 ? `${size.width}×${size.height}` : size.aspectRatio} • {size.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {size.width > 0 && (
          <div 
            className="border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-xs text-gray-500"
            style={{
              width: Math.min(size.width / 4, 120),
              height: Math.min(size.height / 4, 60),
              minHeight: 20
            }}
          >
            {size.width}×{size.height}
          </div>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-4">
      <Tabs defaultValue="recommended" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="recommended">Recommended</TabsTrigger>
          <TabsTrigger value="popular">Popular</TabsTrigger>
          <TabsTrigger value="all">All Sizes</TabsTrigger>
          {showCustomSize && <TabsTrigger value="custom">Custom</TabsTrigger>}
        </TabsList>

        <TabsContent value="recommended" className="space-y-4">
          <div className="text-sm text-muted-foreground">
            {placement ? `Recommended sizes for ${placement} placement` : 'Most popular ad sizes'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recommendedSizes.map((size) => (
              <SizeCard key={size.id} size={size} isRecommended />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="popular" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Monitor className="w-4 h-4" />
              <span className="text-sm font-medium">Desktop</span>
            </div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4" />
              <span className="text-sm font-medium">Mobile</span>
            </div>
          </div>
          
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Monitor className="w-4 h-4" />
                Desktop Sizes
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {DESKTOP_AD_SIZES.filter(size => size.isPopular).map((size) => (
                  <SizeCard key={size.id} size={size} />
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                Mobile Sizes
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {MOBILE_AD_SIZES.filter(size => size.isPopular).map((size) => (
                  <SizeCard key={size.id} size={size} />
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <div className="flex items-center gap-4">
            <Label htmlFor="category">Filter by category:</Label>
            <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as AdCategory | "ALL")}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Categories</SelectItem>
                <SelectItem value={AdCategory.BANNER}>Banners</SelectItem>
                <SelectItem value={AdCategory.RECTANGLE}>Rectangles</SelectItem>
                <SelectItem value={AdCategory.SKYSCRAPER}>Skyscrapers</SelectItem>
                <SelectItem value={AdCategory.MOBILE}>Mobile</SelectItem>
                <SelectItem value={AdCategory.VIDEO}>Video</SelectItem>
                <SelectItem value={AdCategory.RICH_MEDIA}>Rich Media</SelectItem>
                <SelectItem value={AdCategory.NATIVE}>Native</SelectItem>
                <SelectItem value={AdCategory.POPUP}>Popup</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredSizes.map((size) => (
              <SizeCard key={size.id} size={size} />
            ))}
          </div>
        </TabsContent>

        {showCustomSize && (
          <TabsContent value="custom" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Custom Ad Size</CardTitle>
                <CardDescription>
                  Create a custom ad size. Note: Standard IAB sizes perform better.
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
                      className="border-2 border-dashed border-gray-400 bg-white flex items-center justify-center text-sm text-gray-600"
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
                  Use Custom Size
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {selectedSize && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-4">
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