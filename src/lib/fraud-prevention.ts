import { prisma } from "@/lib/prisma"
import { RateLimiter } from "@/lib/rate-limiter"

interface AdEvent {
  adId: string
  adSpaceId: string
  campaignId: string
  ipAddress: string
  userAgent: string
  timestamp: Date
}

interface ClickEvent extends AdEvent {
  serveId: string
}

type ImpressionEvent = AdEvent

interface FraudCheckResult {
  isValid: boolean
  reason?: string
  riskScore: number
}

// Clicks and views of one ad from one IP address, shared by all servers
const clickHistory = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 3,
  keyGenerator: (id: string) => `fraud_clicks:${id}`
})

const impressionHistory = new RateLimiter({
  windowMs: 10 * 1000, // 10 seconds
  maxRequests: 10,
  keyGenerator: (id: string) => `fraud_impressions:${id}`
})

// An IP address stays suspicious for an hour. Not longer, because mobile
// networks put many real visitors behind the same address.
const SUSPICIOUS_IP_MS = 60 * 60 * 1000
const suspiciousIPKey = (ipAddress: string) => `suspicious_ip:${ipAddress}`

class FraudPreventionEngine {
  /**
   * Check if a click is valid (not fraudulent)
   */
  async validateClick(event: ClickEvent): Promise<FraudCheckResult> {
    // Rule 1: Suspicious user agent patterns
    const userAgentRisk = this.analyzeUserAgent(event.userAgent)
    if (userAgentRisk > 0.7) {
      return {
        isValid: false,
        reason: "Suspicious user agent pattern",
        riskScore: userAgentRisk
      }
    }

    const [recentClicks, wasSeen, isSuspicious] = await Promise.all([
      clickHistory.checkLimit(`${event.ipAddress}:${event.adId}`),
      this.wasImpressionCounted(event.serveId),
      this.isSuspiciousIP(event.ipAddress)
    ])

    // Rule 2: Multiple clicks from same IP within time window
    if (!recentClicks.allowed) {
      await this.markSuspiciousIP(event.ipAddress)
      return {
        isValid: false,
        reason: "Multiple clicks from same IP within time window",
        riskScore: 0.9
      }
    }

    // Rule 3: Click on an ad whose view was never counted (click fraud)
    if (!wasSeen) {
      return {
        isValid: false,
        reason: "Click without a counted impression",
        riskScore: 0.8
      }
    }

    // Rule 4: Known suspicious IP
    if (isSuspicious) {
      return {
        isValid: false,
        reason: "Known suspicious IP address",
        riskScore: 0.85
      }
    }

    return {
      isValid: true,
      riskScore: Math.max(userAgentRisk, 0.1)
    }
  }

  /**
   * Check if an impression is valid
   */
  async validateImpression(event: ImpressionEvent): Promise<FraudCheckResult> {
    // Rule 1: Suspicious user agent
    const userAgentRisk = this.analyzeUserAgent(event.userAgent)
    if (userAgentRisk > 0.8) {
      return {
        isValid: false,
        reason: "Suspicious user agent for impression",
        riskScore: userAgentRisk
      }
    }

    // Rule 2: Too many impressions from same IP
    const recentImpressions = await impressionHistory.checkLimit(`${event.ipAddress}:${event.adId}`)
    if (!recentImpressions.allowed) {
      await this.markSuspiciousIP(event.ipAddress)
      return {
        isValid: false,
        reason: "Too many impressions from same IP",
        riskScore: 0.8
      }
    }

    return {
      isValid: true,
      riskScore: Math.max(userAgentRisk, 0.1)
    }
  }

  /**
   * Check that the view of this same served ad was counted, however long ago
   */
  private async wasImpressionCounted(serveId: string): Promise<boolean> {
    const impression = await prisma.trackingEvent.findUnique({
      where: { serveId_type: { serveId, type: "IMPRESSION" } }
    })
    return impression !== null
  }

  /**
   * Analyze user agent for suspicious patterns
   */
  private analyzeUserAgent(userAgent: string): number {
    if (!userAgent || userAgent.length < 10) {
      return 0.9 // Very suspicious
    }

    // Check for bot patterns
    const botPatterns = [
      /bot/i, /crawler/i, /spider/i, /scraper/i,
      /curl/i, /wget/i, /python/i, /java/i
    ]

    for (const pattern of botPatterns) {
      if (pattern.test(userAgent)) {
        return 0.95
      }
    }

    // Check for very old or suspicious browsers
    if (userAgent.includes("MSIE 6") || userAgent.includes("MSIE 7")) {
      return 0.7
    }

    return 0.1 // Low risk
  }

  /**
   * Mark an IP as suspicious
   */
  private async markSuspiciousIP(ipAddress: string): Promise<void> {
    const key = suspiciousIPKey(ipAddress)
    const resetAt = new Date(Date.now() + SUSPICIOUS_IP_MS)
    try {
      await prisma.rateLimit.upsert({
        where: { key },
        create: { key, count: 1, resetAt },
        update: { resetAt }
      })
      console.log(`Marked IP as suspicious: ${ipAddress}`)
    } catch (error) {
      console.error("Failed to mark IP as suspicious:", error)
    }
  }

  private async isSuspiciousIP(ipAddress: string): Promise<boolean> {
    try {
      const row = await prisma.rateLimit.findUnique({ where: { key: suspiciousIPKey(ipAddress) } })
      return row !== null && row.resetAt > new Date()
    } catch (error) {
      console.error("Failed to look up suspicious IP:", error)
      return false
    }
  }

  /**
   * Get fraud statistics
   */
  async getStats() {
    return {
      suspiciousIPs: await prisma.rateLimit.count({
        where: { key: { startsWith: suspiciousIPKey("") }, resetAt: { gt: new Date() } }
      })
    }
  }
}

// Export singleton instance
export const fraudPrevention = new FraudPreventionEngine()

// Export types
export type { ClickEvent, ImpressionEvent, FraudCheckResult }
