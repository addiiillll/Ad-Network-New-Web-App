// Ad Size Management Utilities
import { AdSizeType, AdCategory, AdFormat } from "@prisma/client"
import { IAB_AD_SIZES, AdSize, getAdSizeById } from "./ad-sizes"

// Performance metrics for different ad sizes (based on industry data)
export const AD_SIZE_PERFORMANCE: Record<AdSizeType, { ctr: number; fillRate: number; revenue: number }> = {
  // High performing sizes
  MEDIUM_RECTANGLE: { ctr: 2.8, fillRate: 0.95, revenue: 1.0 },
  LARGE_RECTANGLE: { ctr: 3.2, fillRate: 0.92, revenue: 1.1 },
  LEADERBOARD: { ctr: 2.1, fillRate: 0.88, revenue: 0.9 },
  HALF_PAGE: { ctr: 3.5, fillRate: 0.85, revenue: 1.3 },
  LARGE_MOBILE_BANNER: { ctr: 4.2, fillRate: 0.90, revenue: 1.2 },
  
  // Medium performing sizes
  MOBILE_BANNER: { ctr: 3.8, fillRate: 0.85, revenue: 0.8 },
  WIDE_SKYSCRAPER: { ctr: 2.5, fillRate: 0.75, revenue: 0.9 },
  BILLBOARD: { ctr: 2.0, fillRate: 0.70, revenue: 1.1 },
  LARGE_LEADERBOARD: { ctr: 1.8, fillRate: 0.65, revenue: 0.8 },
  PANORAMA: { ctr: 1.6, fillRate: 0.60, revenue: 0.7 },
  
  // Lower performing sizes
  BANNER: { ctr: 1.5, fillRate: 0.60, revenue: 0.6 },
  SKYSCRAPER: { ctr: 1.2, fillRate: 0.55, revenue: 0.5 },
  SQUARE: { ctr: 2.0, fillRate: 0.70, revenue: 0.7 },
  SMALL_SQUARE: { ctr: 1.8, fillRate: 0.65, revenue: 0.6 },
  VERTICAL_RECTANGLE: { ctr: 2.2, fillRate: 0.68, revenue: 0.8 },
  
  // Mobile formats
  MOBILE_LEADERBOARD: { ctr: 3.5, fillRate: 0.82, revenue: 0.9 },
  
  // Rich media
  PORTRAIT: { ctr: 2.8, fillRate: 0.65, revenue: 1.0 },
  
  // Special formats
  NATIVE: { ctr: 5.5, fillRate: 0.80, revenue: 1.4 },
  VIDEO_RECTANGLE: { ctr: 8.2, fillRate: 0.75, revenue: 2.1 },
  VIDEO_BANNER: { ctr: 6.8, fillRate: 0.70, revenue: 1.8 },
  POPUP: { ctr: 12.5, fillRate: 0.60, revenue: 2.5 },
}

// Get performance metrics for an ad size
export function getAdSizePerformance(sizeType: AdSizeType) {
  return AD_SIZE_PERFORMANCE[sizeType] || { ctr: 2.0, fillRate: 0.75, revenue: 1.0 }
}

// Get recommended ad sizes based on placement and device
export function getRecommendedAdSizes(
  placement: string,
  isMobile: boolean = false,
  maxWidth?: number
): AdSize[] {
  let recommended: AdSize[] = []
  
  if (isMobile) {
    recommended = IAB_AD_SIZES.filter(size => size.isMobile)
  } else {
    switch (placement.toLowerCase()) {
      case 'header':
        recommended = IAB_AD_SIZES.filter(size => 
          ['leaderboard', 'large_leaderboard', 'billboard'].includes(size.id)
        )
        break
      case 'sidebar':
        recommended = IAB_AD_SIZES.filter(size => 
          ['half_page', 'wide_skyscraper', 'medium_rectangle', 'large_rectangle'].includes(size.id)
        )
        break
      case 'content':
      case 'article':
        recommended = IAB_AD_SIZES.filter(size => 
          ['medium_rectangle', 'large_rectangle', 'native_ad'].includes(size.id)
        )
        break
      case 'footer':
        recommended = IAB_AD_SIZES.filter(size => 
          ['leaderboard', 'banner'].includes(size.id)
        )
        break
      default:
        recommended = IAB_AD_SIZES.filter(size => size.isPopular)
    }
  }
  
  // Filter by max width if provided
  if (maxWidth) {
    recommended = recommended.filter(size => size.width <= maxWidth || size.width === 0)
  }
  
  return recommended
}

// Validate ad size compatibility
export function validateAdSizeCompatibility(
  adSize: AdSize,
  containerWidth: number,
  containerHeight: number
): { isCompatible: boolean; issues: string[] } {
  const issues: string[] = []
  
  if (adSize.width > containerWidth) {
    issues.push(`Ad width (${adSize.width}px) exceeds container width (${containerWidth}px)`)
  }
  
  if (adSize.height > containerHeight) {
    issues.push(`Ad height (${adSize.height}px) exceeds container height (${containerHeight}px)`)
  }
  
  // Check aspect ratio compatibility
  const containerRatio = containerWidth / containerHeight
  const adRatio = adSize.width / adSize.height
  
  if (Math.abs(containerRatio - adRatio) > 0.5) {
    issues.push('Ad aspect ratio may not fit well in container')
  }
  
  return {
    isCompatible: issues.length === 0,
    issues
  }
}

// Get optimal ad size for container
export function getOptimalAdSize(
  containerWidth: number,
  containerHeight: number,
  placement: string = 'content',
  format: AdFormat = 'BANNER'
): AdSize | null {
  const candidates = getRecommendedAdSizes(placement, containerWidth <= 768, containerWidth)
  
  // Filter by format
  const formatCandidates = candidates.filter(size => {
    switch (format) {
      case 'VIDEO':
        return size.category === 'VIDEO' || size.id.includes('video')
      case 'NATIVE':
        return size.category === 'NATIVE'
      case 'POPUP':
        return size.category === 'POPUP'
      default:
        return size.category !== 'VIDEO' && size.category !== 'POPUP'
    }
  })
  
  // Find best fit
  let bestFit: AdSize | null = null
  let bestScore = 0
  
  for (const size of formatCandidates) {
    if (size.width === 0 && size.height === 0) {
      // Responsive ad
      return size
    }
    
    const { isCompatible } = validateAdSizeCompatibility(size, containerWidth, containerHeight)
    
    if (isCompatible) {
      const performance = getAdSizePerformance(size.name as AdSizeType)
      const utilization = (size.width * size.height) / (containerWidth * containerHeight)
      const score = performance.revenue * performance.fillRate * utilization
      
      if (score > bestScore) {
        bestScore = score
        bestFit = size
      }
    }
  }
  
  return bestFit
}

// Generate ad size suggestions for a website
export function generateAdSizeSuggestions(
  websiteAnalysis: {
    layout: 'fixed' | 'responsive' | 'fluid'
    headerWidth?: number
    sidebarWidth?: number
    contentWidth?: number
    isMobile?: boolean
  }
): Array<{
  placement: string
  adSize: AdSize
  reasoning: string
  confidence: number
}> {
  const suggestions = []
  
  // Header suggestions
  if (websiteAnalysis.headerWidth) {
    const headerAd = getOptimalAdSize(
      websiteAnalysis.headerWidth,
      120,
      'header'
    )
    if (headerAd) {
      suggestions.push({
        placement: 'header',
        adSize: headerAd,
        reasoning: 'High visibility header placement with good performance',
        confidence: 0.9
      })
    }
  }
  
  // Sidebar suggestions
  if (websiteAnalysis.sidebarWidth && websiteAnalysis.sidebarWidth >= 160) {
    const sidebarAd = getOptimalAdSize(
      websiteAnalysis.sidebarWidth,
      600,
      'sidebar'
    )
    if (sidebarAd) {
      suggestions.push({
        placement: 'sidebar',
        adSize: sidebarAd,
        reasoning: 'Sidebar placement for consistent visibility',
        confidence: 0.8
      })
    }
  }
  
  // Content suggestions
  if (websiteAnalysis.contentWidth) {
    const contentAd = getOptimalAdSize(
      websiteAnalysis.contentWidth,
      300,
      'content'
    )
    if (contentAd) {
      suggestions.push({
        placement: 'content',
        adSize: contentAd,
        reasoning: 'In-content placement for high engagement',
        confidence: 0.95
      })
    }
  }
  
  // Mobile suggestions
  if (websiteAnalysis.isMobile) {
    const mobileAd = getOptimalAdSize(320, 100, 'mobile')
    if (mobileAd) {
      suggestions.push({
        placement: 'mobile',
        adSize: mobileAd,
        reasoning: 'Mobile-optimized placement',
        confidence: 0.85
      })
    }
  }
  
  return suggestions
}

// Ad size conversion utilities
export function convertLegacySize(width: number, height: number): AdSize | null {
  return IAB_AD_SIZES.find(size => size.width === width && size.height === height) || null
}

// Get ad size category from format
export function getAdCategoryFromFormat(format: AdFormat): AdCategory {
  switch (format) {
    case 'VIDEO':
      return 'VIDEO'
    case 'NATIVE':
      return 'NATIVE'
    case 'POPUP':
      return 'POPUP'
    default:
      return 'BANNER'
  }
}

// Responsive ad size utilities
export function generateResponsiveAdCode(
  adSpaceId: string,
  apiKey: string,
  minWidth: number = 300,
  maxWidth: number = 970
): string {
  return `
<!-- Responsive Ad Space -->
<div id="ad-space-${adSpaceId}" class="responsive-ad-container">
  <script>
    (function() {
      var container = document.getElementById('ad-space-${adSpaceId}');
      var containerWidth = container.offsetWidth;
      var adWidth = Math.min(Math.max(containerWidth, ${minWidth}), ${maxWidth});
      
      // Load appropriate ad size based on container width
      var script = document.createElement('script');
      script.src = '/sdk/adnetwork-sdk.js';
      script.onload = function() {
        AdNetwork.loadAd({
          apiKey: '${apiKey}',
          adSpaceId: '${adSpaceId}',
          width: adWidth,
          responsive: true
        });
      };
      document.head.appendChild(script);
    })();
  </script>
</div>

<style>
.responsive-ad-container {
  width: 100%;
  max-width: ${maxWidth}px;
  min-width: ${minWidth}px;
  margin: 0 auto;
  text-align: center;
}
</style>
  `.trim()
}

export default {
  getAdSizePerformance,
  getRecommendedAdSizes,
  validateAdSizeCompatibility,
  getOptimalAdSize,
  generateAdSizeSuggestions,
  convertLegacySize,
  getAdCategoryFromFormat,
  generateResponsiveAdCode
}