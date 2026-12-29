import { prisma } from "@/lib/prisma"

export class CampaignAnalyticsService {

  private static startOfToday(): Date {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today
  }

  /**
   * Build the daily-analytics upsert for an impression as an un-awaited
   * PrismaPromise, so callers can include it in a `$transaction([...])` together
   * with the financial mutations for the same event (atomic billing).
   */
  static buildImpressionAnalytics(data: {
    campaignId: string
    bidAmount: number
  }) {
    const today = this.startOfToday()
    return prisma.campaignAnalytics.upsert({
      where: {
        campaignId_date: {
          campaignId: data.campaignId,
          date: today
        }
      },
      update: {
        impressions: { increment: 1 },
        spend: { increment: data.bidAmount }
      },
      create: {
        campaignId: data.campaignId,
        date: today,
        impressions: 1,
        spend: data.bidAmount
      }
    })
  }

  /**
   * Build the daily-analytics upsert for a click as an un-awaited PrismaPromise
   * (see buildImpressionAnalytics). Note: derived metrics (ctr/cpc/fraudRate)
   * are NOT recomputed here — call refreshDailyMetrics() after the transaction
   * commits, since that recompute reads the post-write row.
   */
  static buildClickAnalytics(data: {
    campaignId: string
    isFraudulent?: boolean
    spend?: number
  }) {
    const today = this.startOfToday()
    const updateData = data.isFraudulent ? {
      fraudClicks: { increment: 1 }
    } : {
      clicks: { increment: 1 },
      spend: { increment: data.spend || 0 }
    }

    return prisma.campaignAnalytics.upsert({
      where: {
        campaignId_date: {
          campaignId: data.campaignId,
          date: today
        }
      },
      update: updateData,
      create: {
        campaignId: data.campaignId,
        date: today,
        clicks: data.isFraudulent ? 0 : 1,
        fraudClicks: data.isFraudulent ? 1 : 0,
        spend: data.isFraudulent ? 0 : data.spend || 0
      }
    })
  }

  /**
   * Build the daily-analytics upsert for a conversion as an un-awaited
   * PrismaPromise (see buildImpressionAnalytics). Recording the spend here is
   * what makes CPA campaigns count against their budget.
   */
  static buildConversionAnalytics(data: {
    campaignId: string
    spend: number
  }) {
    const today = this.startOfToday()
    return prisma.campaignAnalytics.upsert({
      where: {
        campaignId_date: {
          campaignId: data.campaignId,
          date: today
        }
      },
      update: {
        conversions: { increment: 1 },
        spend: { increment: data.spend }
      },
      create: {
        campaignId: data.campaignId,
        date: today,
        conversions: 1,
        spend: data.spend
      }
    })
  }

  static async recordImpression(data: {
    campaignId: string
    bidAmount: number
  }) {
    try {
      await this.buildImpressionAnalytics(data)
    } catch (error) {
      console.error("Failed to record impression:", error)
    }
  }

  static async recordClick(data: {
    campaignId: string
    isFraudulent?: boolean
    spend?: number
  }) {
    try {
      await this.buildClickAnalytics(data)
      await this.refreshDailyMetrics(data.campaignId)
    } catch (error) {
      console.error("Failed to record click:", error)
    }
  }

  /**
   * Recompute derived daily metrics (ctr/cpc/fraudRate) for a campaign. This is
   * a non-financial refresh of already-recorded counters, safe to run after the
   * billing transaction commits.
   */
  static async refreshDailyMetrics(campaignId: string, date: Date = this.startOfToday()) {
    await this.updateMetrics(campaignId, date)
  }

  private static async updateMetrics(campaignId: string, date: Date) {
    const analytics = await prisma.campaignAnalytics.findUnique({
      where: { campaignId_date: { campaignId, date } }
    })

    if (!analytics) return

    const ctr = analytics.impressions > 0 ? (analytics.clicks / analytics.impressions) * 100 : 0
    const cpc = analytics.clicks > 0 ? analytics.spend / analytics.clicks : 0
    const fraudRate = (analytics.clicks + analytics.fraudClicks) > 0 ?
      (analytics.fraudClicks / (analytics.clicks + analytics.fraudClicks)) * 100 : 0

    await prisma.campaignAnalytics.update({
      where: { campaignId_date: { campaignId, date } },
      data: { ctr, cpc, fraudRate }
    })
  }
}
