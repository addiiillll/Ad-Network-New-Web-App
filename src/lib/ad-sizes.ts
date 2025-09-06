// IAB Standard Ad Sizes and Types
// Based on Interactive Advertising Bureau (IAB) standards

export interface AdSize {
  id: string
  name: string
  displayName: string
  width: number
  height: number
  category: AdCategory
  description: string
  isPopular: boolean
  isMobile: boolean
  aspectRatio: string
}

export enum AdCategory {
  BANNER = 'BANNER',
  RECTANGLE = 'RECTANGLE', 
  SKYSCRAPER = 'SKYSCRAPER',
  MOBILE = 'MOBILE',
  RICH_MEDIA = 'RICH_MEDIA',
  NATIVE = 'NATIVE',
  VIDEO = 'VIDEO',
  POPUP = 'POPUP'
}

// IAB Standard Ad Sizes
export const IAB_AD_SIZES: AdSize[] = [
  // Horizontal Banners
  {
    id: 'leaderboard',
    name: 'LEADERBOARD',
    displayName: 'Leaderboard',
    width: 728,
    height: 90,
    category: AdCategory.BANNER,
    description: 'Top of page header banner, high visibility',
    isPopular: true,
    isMobile: false,
    aspectRatio: '8.1:1'
  },
  {
    id: 'banner',
    name: 'BANNER',
    displayName: 'Banner',
    width: 468,
    height: 60,
    category: AdCategory.BANNER,
    description: 'Traditional banner ad, legacy format',
    isPopular: false,
    isMobile: false,
    aspectRatio: '7.8:1'
  },
  {
    id: 'large_leaderboard',
    name: 'LARGE_LEADERBOARD',
    displayName: 'Large Leaderboard',
    width: 970,
    height: 90,
    category: AdCategory.BANNER,
    description: 'Extended leaderboard for wider layouts',
    isPopular: false,
    isMobile: false,
    aspectRatio: '10.8:1'
  },
  {
    id: 'billboard',
    name: 'BILLBOARD',
    displayName: 'Billboard',
    width: 970,
    height: 250,
    category: AdCategory.BANNER,
    description: 'Large banner with high impact',
    isPopular: false,
    isMobile: false,
    aspectRatio: '3.9:1'
  },
  {
    id: 'panorama',
    name: 'PANORAMA',
    displayName: 'Panorama',
    width: 980,
    height: 120,
    category: AdCategory.BANNER,
    description: 'Wide panoramic banner format',
    isPopular: false,
    isMobile: false,
    aspectRatio: '8.2:1'
  },

  // Mobile Banners
  {
    id: 'mobile_banner',
    name: 'MOBILE_BANNER',
    displayName: 'Mobile Banner',
    width: 320,
    height: 50,
    category: AdCategory.MOBILE,
    description: 'Standard mobile banner ad',
    isPopular: true,
    isMobile: true,
    aspectRatio: '6.4:1'
  },
  {
    id: 'large_mobile_banner',
    name: 'LARGE_MOBILE_BANNER',
    displayName: 'Large Mobile Banner',
    width: 320,
    height: 100,
    category: AdCategory.MOBILE,
    description: 'Larger mobile banner for better visibility',
    isPopular: true,
    isMobile: true,
    aspectRatio: '3.2:1'
  },
  {
    id: 'mobile_leaderboard',
    name: 'MOBILE_LEADERBOARD',
    displayName: 'Mobile Leaderboard',
    width: 320,
    height: 50,
    category: AdCategory.MOBILE,
    description: 'Mobile version of leaderboard',
    isPopular: false,
    isMobile: true,
    aspectRatio: '6.4:1'
  },

  // Rectangles
  {
    id: 'medium_rectangle',
    name: 'MEDIUM_RECTANGLE',
    displayName: 'Medium Rectangle',
    width: 300,
    height: 250,
    category: AdCategory.RECTANGLE,
    description: 'Most popular ad size, versatile placement',
    isPopular: true,
    isMobile: false,
    aspectRatio: '1.2:1'
  },
  {
    id: 'large_rectangle',
    name: 'LARGE_RECTANGLE',
    displayName: 'Large Rectangle',
    width: 336,
    height: 280,
    category: AdCategory.RECTANGLE,
    description: 'Larger rectangle for better performance',
    isPopular: true,
    isMobile: false,
    aspectRatio: '1.2:1'
  },
  {
    id: 'square',
    name: 'SQUARE',
    displayName: 'Square',
    width: 250,
    height: 250,
    category: AdCategory.RECTANGLE,
    description: 'Perfect square format',
    isPopular: false,
    isMobile: false,
    aspectRatio: '1:1'
  },
  {
    id: 'small_square',
    name: 'SMALL_SQUARE',
    displayName: 'Small Square',
    width: 200,
    height: 200,
    category: AdCategory.RECTANGLE,
    description: 'Compact square format',
    isPopular: false,
    isMobile: false,
    aspectRatio: '1:1'
  },
  {
    id: 'vertical_rectangle',
    name: 'VERTICAL_RECTANGLE',
    displayName: 'Vertical Rectangle',
    width: 240,
    height: 400,
    category: AdCategory.RECTANGLE,
    description: 'Tall rectangle format',
    isPopular: false,
    isMobile: false,
    aspectRatio: '0.6:1'
  },

  // Skyscrapers
  {
    id: 'skyscraper',
    name: 'SKYSCRAPER',
    displayName: 'Skyscraper',
    width: 120,
    height: 600,
    category: AdCategory.SKYSCRAPER,
    description: 'Narrow vertical ad, legacy format',
    isPopular: false,
    isMobile: false,
    aspectRatio: '0.2:1'
  },
  {
    id: 'wide_skyscraper',
    name: 'WIDE_SKYSCRAPER',
    displayName: 'Wide Skyscraper',
    width: 160,
    height: 600,
    category: AdCategory.SKYSCRAPER,
    description: 'Wider vertical sidebar ad',
    isPopular: false,
    isMobile: false,
    aspectRatio: '0.27:1'
  },
  {
    id: 'half_page',
    name: 'HALF_PAGE',
    displayName: 'Half Page',
    width: 300,
    height: 600,
    category: AdCategory.SKYSCRAPER,
    description: 'Large vertical ad, high performance',
    isPopular: true,
    isMobile: false,
    aspectRatio: '0.5:1'
  },

  // Rich Media & High Impact
  {
    id: 'portrait',
    name: 'PORTRAIT',
    displayName: 'Portrait',
    width: 300,
    height: 1050,
    category: AdCategory.RICH_MEDIA,
    description: 'Extra tall portrait format',
    isPopular: false,
    isMobile: false,
    aspectRatio: '0.29:1'
  },

  // Video Formats
  {
    id: 'video_banner',
    name: 'VIDEO_BANNER',
    displayName: 'Video Banner',
    width: 728,
    height: 90,
    category: AdCategory.VIDEO,
    description: 'Video leaderboard format',
    isPopular: false,
    isMobile: false,
    aspectRatio: '8.1:1'
  },
  {
    id: 'video_rectangle',
    name: 'VIDEO_RECTANGLE',
    displayName: 'Video Rectangle',
    width: 300,
    height: 250,
    category: AdCategory.VIDEO,
    description: 'Video in rectangle format',
    isPopular: false,
    isMobile: false,
    aspectRatio: '1.2:1'
  },

  // Native & Popup
  {
    id: 'native_ad',
    name: 'NATIVE',
    displayName: 'Native Ad',
    width: 0,
    height: 0,
    category: AdCategory.NATIVE,
    description: 'Responsive native ad that blends with content',
    isPopular: false,
    isMobile: true,
    aspectRatio: 'responsive'
  },
  {
    id: 'popup_ad',
    name: 'POPUP',
    displayName: 'Popup Ad',
    width: 0,
    height: 0,
    category: AdCategory.POPUP,
    description: 'Fullscreen popup/interstitial ad',
    isPopular: false,
    isMobile: true,
    aspectRatio: 'fullscreen'
  }
]

// Popular ad sizes (IAB + Google AdSense recommended)
export const POPULAR_AD_SIZES = IAB_AD_SIZES.filter(size => size.isPopular)

// Mobile-optimized ad sizes
export const MOBILE_AD_SIZES = IAB_AD_SIZES.filter(size => size.isMobile)

// Desktop ad sizes
export const DESKTOP_AD_SIZES = IAB_AD_SIZES.filter(size => !size.isMobile)

// Helper functions
export const getAdSizeById = (id: string): AdSize | undefined => {
  return IAB_AD_SIZES.find(size => size.id === id)
}

export const getAdSizesByCategory = (category: AdCategory): AdSize[] => {
  return IAB_AD_SIZES.filter(size => size.category === category)
}

export const getAdSizeByDimensions = (width: number, height: number): AdSize | undefined => {
  return IAB_AD_SIZES.find(size => size.width === width && size.height === height)
}

export const formatAdSizeDisplay = (adSize: AdSize): string => {
  if (adSize.width === 0 && adSize.height === 0) {
    return adSize.displayName
  }
  return `${adSize.displayName} (${adSize.width}×${adSize.height})`
}

// Ad size validation
export const isValidAdSize = (width: number, height: number): boolean => {
  return IAB_AD_SIZES.some(size => size.width === width && size.height === height)
}

// Get recommended ad sizes for different placements
export const getRecommendedSizes = (placement: 'header' | 'sidebar' | 'content' | 'footer' | 'mobile'): AdSize[] => {
  switch (placement) {
    case 'header':
      return IAB_AD_SIZES.filter(size => 
        ['leaderboard', 'large_leaderboard', 'billboard'].includes(size.id)
      )
    case 'sidebar':
      return IAB_AD_SIZES.filter(size => 
        ['half_page', 'wide_skyscraper', 'medium_rectangle', 'large_rectangle'].includes(size.id)
      )
    case 'content':
      return IAB_AD_SIZES.filter(size => 
        ['medium_rectangle', 'large_rectangle', 'square'].includes(size.id)
      )
    case 'footer':
      return IAB_AD_SIZES.filter(size => 
        ['leaderboard', 'banner'].includes(size.id)
      )
    case 'mobile':
      return MOBILE_AD_SIZES
    default:
      return POPULAR_AD_SIZES
  }
}