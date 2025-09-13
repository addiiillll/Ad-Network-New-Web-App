import { prisma } from "@/lib/prisma"

export interface TrafficTierInfo {
  tier: string
  minViews: number
  maxViews: number
  label: string
}

export const TRAFFIC_TIERS: TrafficTierInfo[] = [
  { tier: "SMALL", minViews: 0, maxViews: 10000, label: "Small (0-10K)" },
  { tier: "MEDIUM", minViews: 10001, maxViews: 100000, label: "Medium (10K-100K)" },
  { tier: "LARGE", minViews: 100001, maxViews: 1000000, label: "Large (100K-1M)" },
  { tier: "ENTERPRISE", minViews: 1000001, maxViews: Infinity, label: "Enterprise (1M+)" }
]

export class TrafficVerificationService {
  /**
   * Calculate traffic tier based on monthly views
   */
  static calculateTrafficTier(monthlyViews: number): string {
    for (const tier of TRAFFIC_TIERS) {
      if (monthlyViews >= tier.minViews && monthlyViews <= tier.maxViews) {
        return tier.tier
      }
    }
    return "SMALL" // Default fallback
  }

  /**
   * Get actual monthly traffic for a publisher
   */
  static async getActualMonthlyTraffic(publisherId: string): Promise<number> {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const metrics = await prisma.publisherMetrics.findMany({
      where: {
        publisherId,
        date: { gte: thirtyDaysAgo }
      },
      select: { totalViews: true }
    })

    return metrics.reduce((sum, metric) => sum + metric.totalViews, 0)
  }

  /**
   * Verify publisher traffic after 30 days
   */
  static async verifyPublisherTraffic(publisherId: string): Promise<{
    success: boolean
    actualTier: string
    claimedTier: string
    discrepancy: number
    isVerified: boolean
  }> {
    try {
      const publisher = await prisma.publisherProfile.findUnique({
        where: { id: publisherId }
      })

      if (!publisher) {
        throw new Error("Publisher not found")
      }

      // Check if publisher has been active for at least 30 days
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      if (publisher.createdAt > thirtyDaysAgo) {
        return {
          success: false,
          actualTier: "",
          claimedTier: publisher.claimedTrafficTier || "",
          discrepancy: 0,
          isVerified: false
        }
      }

      // Get actual traffic
      const actualMonthlyViews = await this.getActualMonthlyTraffic(publisherId)
      const actualTier = this.calculateTrafficTier(actualMonthlyViews)
      
      // Get claimed traffic tier (convert from monthlyTraffic number to tier)
      const claimedTier = publisher.claimedTrafficTier || this.calculateTrafficTier(publisher.monthlyTraffic)
      
      // Calculate discrepancy
      const claimedViews = publisher.monthlyTraffic
      const discrepancy = claimedViews > 0 
        ? Math.abs((actualMonthlyViews - claimedViews) / claimedViews) * 100 
        : 100

      // Verify if discrepancy is acceptable (less than 50%)
      const isVerified = discrepancy <= 50

      // Update publisher profile
      await prisma.publisherProfile.update({
        where: { id: publisherId },
        data: {
          actualTrafficTier: actualTier,
          trafficDiscrepancy: discrepancy,
          isTrafficVerified: isVerified,
          trafficVerifiedAt: isVerified ? new Date() : null,
          trafficLastCalculated: new Date()
        }
      })

      return {
        success: true,
        actualTier,
        claimedTier,
        discrepancy,
        isVerified
      }
    } catch (error) {
      console.error("Traffic verification error:", error)
      return {
        success: false,
        actualTier: "",
        claimedTier: "",
        discrepancy: 0,
        isVerified: false
      }
    }
  }

  /**
   * Get traffic tier info by tier name
   */
  static getTrafficTierInfo(tier: string): TrafficTierInfo | undefined {
    return TRAFFIC_TIERS.find(t => t.tier === tier)
  }

  /**
   * Check if publisher needs traffic verification
   */
  static async needsVerification(publisherId: string): Promise<boolean> {
    const publisher = await prisma.publisherProfile.findUnique({
      where: { id: publisherId }
    })

    if (!publisher) return false

    // Check if 30 days have passed since creation
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // Check if already verified or calculated recently (within 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    return (
      publisher.createdAt <= thirtyDaysAgo && 
      !publisher.isTrafficVerified &&
      (!publisher.trafficLastCalculated || publisher.trafficLastCalculated <= sevenDaysAgo)
    )
  }
}