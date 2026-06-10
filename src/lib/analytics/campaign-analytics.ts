import { prisma } from "@/lib/prisma"

export class CampaignAnalyticsService {
  
  static async recordImpression(data: {
    campaignId: string
    bidAmount: number
  }) {
    try {
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      await prisma.campaignAnalytics.upsert({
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
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const updateData = data.isFraudulent ? {
        fraudClicks: { increment: 1 }
      } : {
        clicks: { increment: 1 },
        spend: { increment: data.spend || 0 }
      }

      await prisma.campaignAnalytics.upsert({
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

      await this.updateMetrics(data.campaignId, today)
    } catch (error) {
      console.error("Failed to record click:", error)
    }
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
