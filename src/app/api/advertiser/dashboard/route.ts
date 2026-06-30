import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      )
    }

    if (session.user.role !== "ADVERTISER") {
      return NextResponse.json(
        { message: "Only advertisers can access this endpoint" },
        { status: 403 }
      )
    }

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const graphStart = new Date(todayStart)
    graphStart.setDate(graphStart.getDate() - 13)

    // Get advertiser profile
    const advertiserProfile = await prisma.advertiserProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        industry: { select: { name: true } },
        campaigns: {
          include: {
            ads: true,
            analytics: {
              where: {
                date: {
                  gte: graphStart,
                },
              },
              orderBy: { date: "asc" },
            },
            adPlacements: {
              include: {
                adSpace: {
                  include: {
                    publisher: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!advertiserProfile) {
      return NextResponse.json(
        { message: "Advertiser profile not found" },
        { status: 404 }
      )
    }

    // Source of truth for "spent": campaignAnalytics.spend (same store the
    // bidding engine gates budgets on). The 14-day analytics include above is
    // only for the graph + todaySpent; all-time spend needs a separate aggregate.
    const campaignIds = advertiserProfile.campaigns.map(campaign => campaign.id)
    const spendRows = campaignIds.length
      ? await prisma.campaignAnalytics.groupBy({
          by: ["campaignId"],
          where: { campaignId: { in: campaignIds } },
          _sum: { spend: true },
        })
      : []
    const spentByCampaign = new Map(spendRows.map(r => [r.campaignId, r._sum.spend || 0]))

    // Calculate stats from campaigns and ad placements
    const allPlacements = advertiserProfile.campaigns.flatMap(campaign => campaign.adPlacements)

    const totalImpressions = allPlacements.reduce((sum, placement) => sum + placement.impressions, 0)
    const totalClicks = allPlacements.reduce((sum, placement) => sum + placement.clicks, 0)
    const totalSpent = Array.from(spentByCampaign.values()).reduce((sum, spend) => sum + spend, 0)
    const totalConversions = allPlacements.reduce((sum, placement) => sum + placement.conversions, 0)
    const todayAnalytics = advertiserProfile.campaigns.flatMap(campaign => campaign.analytics)
      .filter(item => item.date >= todayStart)
    const todayImpressions = todayAnalytics.reduce((sum, item) => sum + item.impressions, 0)
    const todayClicks = todayAnalytics.reduce((sum, item) => sum + item.clicks, 0)
    const todaySpent = todayAnalytics.reduce((sum, item) => sum + item.spend, 0)
    
    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0
    const costPerConversion = totalConversions > 0 ? totalSpent / totalConversions : 0

    const stats = {
      totalSpent: parseFloat(totalSpent.toFixed(2)),
      todaySpent: parseFloat(todaySpent.toFixed(2)),
      totalImpressions,
      todayImpressions,
      totalClicks,
      todayClicks,
      ctr: parseFloat(ctr.toFixed(2)),
      activeCampaigns: advertiserProfile.campaigns.filter(campaign => campaign.status === "ACTIVE").length,
      remainingBudget: advertiserProfile.balance,
      conversions: totalConversions,
      costPerConversion: parseFloat(costPerConversion.toFixed(2)),
      adminVerified: advertiserProfile.adminVerified,
      adminVerifiedAt: advertiserProfile.adminVerifiedAt,
      adminNotes: advertiserProfile.adminNotes,
    }

    // Get recent campaigns with their performance
    const recentCampaigns = advertiserProfile.campaigns
      .slice(0, 5)
      .map(campaign => {
        const campaignPlacements = campaign.adPlacements
        const campaignImpressions = campaignPlacements.reduce((sum, p) => sum + p.impressions, 0)
        const campaignClicks = campaignPlacements.reduce((sum, p) => sum + p.clicks, 0)
        const campaignSpent = spentByCampaign.get(campaign.id) || 0
        const campaignCTR = campaignImpressions > 0 ? (campaignClicks / campaignImpressions) * 100 : 0

        return {
          id: campaign.id,
          name: campaign.name,
          status: campaign.status,
          budget: campaign.budget,
          spent: parseFloat(campaignSpent.toFixed(2)),
          impressions: campaignImpressions,
          clicks: campaignClicks,
          ctr: parseFloat(campaignCTR.toFixed(2)),
          startDate: campaign.startDate,
          endDate: campaign.endDate,
        }
      })

    const graphBuckets = new Map<string, {
      date: string
      spend: number
      impressions: number
      clicks: number
      conversions: number
    }>()

    for (let index = 0; index < 14; index++) {
      const date = new Date(graphStart)
      date.setDate(graphStart.getDate() + index)
      const key = date.toISOString().slice(0, 10)

      graphBuckets.set(key, {
        date: key,
        spend: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
      })
    }

    advertiserProfile.campaigns
      .flatMap(campaign => campaign.analytics)
      .forEach(item => {
        const key = item.date.toISOString().slice(0, 10)
        const bucket = graphBuckets.get(key)

        if (!bucket) return

        bucket.spend += item.spend
        bucket.impressions += item.impressions
        bucket.clicks += item.clicks
        bucket.conversions += item.conversions
      })

    const graphData = Array.from(graphBuckets.values()).map(item => ({
      ...item,
      spend: parseFloat(item.spend.toFixed(2)),
      ctr: item.impressions > 0 ? parseFloat(((item.clicks / item.impressions) * 100).toFixed(2)) : 0,
    }))

    return NextResponse.json({
      stats,
      recentCampaigns,
      graphData,
      profile: {
        companyName: advertiserProfile.companyName,
        website: advertiserProfile.website,
        industry: advertiserProfile.industry.name,

      },
    })
  } catch (error) {
    console.error("Advertiser dashboard error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}
