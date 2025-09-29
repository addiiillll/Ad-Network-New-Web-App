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

    // Get advertiser profile
    const advertiserProfile = await prisma.advertiserProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        industry: { select: { name: true } },
        campaigns: {
          include: {
            ads: true,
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

    // Calculate stats from campaigns and ad placements
    const allPlacements = advertiserProfile.campaigns.flatMap(campaign => campaign.adPlacements)
    
    const totalImpressions = allPlacements.reduce((sum, placement) => sum + placement.impressions, 0)
    const totalClicks = allPlacements.reduce((sum, placement) => sum + placement.clicks, 0)
    const totalSpent = allPlacements.reduce((sum, placement) => sum + placement.cost, 0)
    const totalConversions = allPlacements.reduce((sum, placement) => sum + placement.conversions, 0)
    
    // Calculate today's stats (mock for now since we don't have date filtering)
    const todayImpressions = Math.floor(totalImpressions * 0.05) // Assume 5% of total is today
    const todayClicks = Math.floor(totalClicks * 0.05)
    const todaySpent = totalSpent * 0.05
    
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
        const campaignSpent = campaignPlacements.reduce((sum, p) => sum + p.cost, 0)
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

    return NextResponse.json({
      stats,
      recentCampaigns,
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
