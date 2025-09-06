import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const campaignId = searchParams.get("campaignId")
    const timeframe = searchParams.get("timeframe") || "7d"

    if (!campaignId) {
      return NextResponse.json({ error: "Campaign ID required" }, { status: 400 })
    }

    // Verify campaign ownership
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: campaignId,
        advertiser: { userId: session.user.id }
      }
    })

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 })
    }

    // Calculate date range
    const endDate = new Date()
    const startDate = new Date()
    
    switch (timeframe) {
      case "1d": startDate.setDate(endDate.getDate() - 1); break
      case "7d": startDate.setDate(endDate.getDate() - 7); break
      case "30d": startDate.setDate(endDate.getDate() - 30); break
      case "90d": startDate.setDate(endDate.getDate() - 90); break
      default: startDate.setDate(endDate.getDate() - 7)
    }

    // Get analytics data
    const analytics = await prisma.campaignAnalytics.findMany({
      where: {
        campaignId,
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: { date: 'asc' }
    })

    // Calculate totals and trends
    const totals = analytics.reduce((acc, day) => ({
      impressions: acc.impressions + day.impressions,
      clicks: acc.clicks + day.clicks,
      conversions: acc.conversions + day.conversions,
      spend: acc.spend + day.spend,
      revenue: acc.revenue + day.revenue,
      fraudClicks: acc.fraudClicks + day.fraudClicks,
      fraudImpressions: acc.fraudImpressions + day.fraudImpressions,
    }), {
      impressions: 0, clicks: 0, conversions: 0, spend: 0, 
      revenue: 0, fraudClicks: 0, fraudImpressions: 0
    })

    // Calculate performance metrics
    const ctr = totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0
    const cpc = totals.clicks > 0 ? totals.spend / totals.clicks : 0
    const cpm = totals.impressions > 0 ? (totals.spend / totals.impressions) * 1000 : 0
    const cpa = totals.conversions > 0 ? totals.spend / totals.conversions : 0
    const roas = totals.spend > 0 ? totals.revenue / totals.spend : 0
    const fraudRate = totals.clicks > 0 ? (totals.fraudClicks / totals.clicks) * 100 : 0

    // Budget analysis
    const budgetUsed = totals.spend
    const budgetRemaining = campaign.budget - budgetUsed
    const budgetUtilization = campaign.budget > 0 ? (budgetUsed / campaign.budget) * 100 : 0

    // Trend analysis (compare with previous period)
    const previousStartDate = new Date(startDate)
    previousStartDate.setDate(previousStartDate.getDate() - (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    
    const previousAnalytics = await prisma.campaignAnalytics.findMany({
      where: {
        campaignId,
        date: {
          gte: previousStartDate,
          lt: startDate
        }
      }
    })

    const previousTotals = previousAnalytics.reduce((acc, day) => ({
      impressions: acc.impressions + day.impressions,
      clicks: acc.clicks + day.clicks,
      spend: acc.spend + day.spend,
    }), { impressions: 0, clicks: 0, spend: 0 })

    const trends = {
      impressions: previousTotals.impressions > 0 ? 
        ((totals.impressions - previousTotals.impressions) / previousTotals.impressions) * 100 : 0,
      clicks: previousTotals.clicks > 0 ? 
        ((totals.clicks - previousTotals.clicks) / previousTotals.clicks) * 100 : 0,
      spend: previousTotals.spend > 0 ? 
        ((totals.spend - previousTotals.spend) / previousTotals.spend) * 100 : 0,
    }

    return NextResponse.json({
      success: true,
      data: {
        campaign: {
          id: campaign.id,
          name: campaign.name,
          status: campaign.status,
          budget: campaign.budget,
          startDate: campaign.startDate,
          endDate: campaign.endDate
        },
        totals,
        metrics: {
          ctr: Number(ctr.toFixed(2)),
          cpc: Number(cpc.toFixed(2)),
          cpm: Number(cpm.toFixed(2)),
          cpa: Number(cpa.toFixed(2)),
          roas: Number(roas.toFixed(2)),
          fraudRate: Number(fraudRate.toFixed(2))
        },
        budget: {
          total: campaign.budget,
          used: Number(budgetUsed.toFixed(2)),
          remaining: Number(budgetRemaining.toFixed(2)),
          utilization: Number(budgetUtilization.toFixed(2))
        },
        trends: {
          impressions: Number(trends.impressions.toFixed(2)),
          clicks: Number(trends.clicks.toFixed(2)),
          spend: Number(trends.spend.toFixed(2))
        },
        dailyData: analytics.map(day => ({
          date: day.date,
          impressions: day.impressions,
          clicks: day.clicks,
          conversions: day.conversions,
          spend: day.spend,
          ctr: day.impressions > 0 ? (day.clicks / day.impressions) * 100 : 0,
          cpc: day.clicks > 0 ? day.spend / day.clicks : 0
        })),
        timeframe,
        lastUpdated: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error("Campaign analytics error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}