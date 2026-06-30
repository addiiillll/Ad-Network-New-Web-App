import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { PricingModel } from "@prisma/client"

const campaignUpdateSchema = z.object({
  name: z.string().min(1, "Campaign name is required").optional(),
  description: z.string().optional(),
  budget: z.number().min(1, "Budget must be greater than 0").optional(),
  dailyBudget: z.number().min(1, "Daily budget must be greater than 0").optional(),
  pricingModel: z.enum(["CPC", "CPM", "CPA"]).optional(),
  bidAmount: z.number().min(0.01, "Bid amount must be greater than 0").optional(),
  targetRegions: z.array(z.string()).min(1, "At least one target region is required").optional(),
  targetCategories: z.array(z.string()).min(1, "At least one target category is required").optional(),
  startDate: z.string().optional(),
  endDate: z.string().nullable().optional(),
  frequencyCap: z.number().min(1).max(50).optional(),
  frequencyPeriod: z.enum(["DAILY", "WEEKLY", "CAMPAIGN"]).optional(),
  geoTargetingType: z.enum(["GLOBAL", "COUNTRY", "STATE", "CITY", "PINCODE"]).optional(),
  targetCountries: z.array(z.string()).optional(),
  targetStates: z.array(z.string()).optional(),
  targetCities: z.array(z.string()).optional(),
  targetPincodes: z.array(z.string()).optional(),
})

// GET /api/advertiser/campaigns/[id] - Get specific campaign details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    // Get campaign with full details
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        advertiser: {
          include: {
            user: true,
          },
        },
        ads: {
          include: {
            adPlacements: {
              select: {
                impressions: true,
                clicks: true,
                conversions: true,
                cost: true,
              },
            },
          },
        },
        adPlacements: {
          include: {
            adSpace: {
              include: {
                publisher: {
                  select: {
                    websiteName: true,
                    websiteUrl: true,
                  },
                },
              },
            },
          },
        },
        analytics: {
          select: {
            spend: true,
          },
        },
      },
    })

    if (!campaign) {
      return NextResponse.json(
        { message: "Campaign not found" },
        { status: 404 }
      )
    }

    // Check if user owns this campaign
    if (campaign.advertiser.user.id !== session.user.id) {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      )
    }

    // Calculate campaign metrics. Source of truth for "spent" is
    // campaignAnalytics.spend (same store the bidding engine gates budgets on),
    // so the campaign-level spend / remainingBudget here matches the engine.
    // Per-ad cost below still comes from adPlacement.cost since analytics has no
    // per-ad breakdown; both stores are incremented by the same amount per event.
    const totalImpressions = campaign.adPlacements.reduce((sum, p) => sum + p.impressions, 0)
    const totalClicks = campaign.adPlacements.reduce((sum, p) => sum + p.clicks, 0)
    const totalConversions = campaign.adPlacements.reduce((sum, p) => sum + p.conversions, 0)
    const totalSpent = campaign.analytics.reduce((sum, a) => sum + a.spend, 0)
    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0
    const costPerClick = totalClicks > 0 ? totalSpent / totalClicks : 0
    const costPerConversion = totalConversions > 0 ? totalSpent / totalConversions : 0

    // Calculate ad metrics
    const adsWithMetrics = campaign.ads.map((ad) => {
      const adImpressions = ad.adPlacements.reduce((sum, p) => sum + p.impressions, 0)
      const adClicks = ad.adPlacements.reduce((sum, p) => sum + p.clicks, 0)
      const adConversions = ad.adPlacements.reduce((sum, p) => sum + p.conversions, 0)
      const adCost = ad.adPlacements.reduce((sum, p) => sum + p.cost, 0)
      const adCtr = adImpressions > 0 ? (adClicks / adImpressions) * 100 : 0
      const adCostPerClick = adClicks > 0 ? adCost / adClicks : 0

      return {
        ...ad,
        impressions: adImpressions,
        clicks: adClicks,
        conversions: adConversions,
        ctr: parseFloat(adCtr.toFixed(2)),
        costPerClick: parseFloat(adCostPerClick.toFixed(2)),
        adPlacements: undefined, // Remove to avoid circular reference
      }
    })

    const targetCategoryRecords = campaign.targetCategories.length
      ? await prisma.category.findMany({
          where: { id: { in: campaign.targetCategories } },
          select: { id: true, name: true },
        })
      : []
    const targetCategoryNameMap = new Map(targetCategoryRecords.map((category) => [category.id, category.name]))
    const targetCategoryNames = campaign.targetCategories.map((id) => targetCategoryNameMap.get(id) || id)

    const targetRegionNames = await resolveTargetRegionNames({
      geoTargetingType: campaign.geoTargetingType,
      targetCountries: campaign.targetCountries,
      targetStates: campaign.targetStates,
      targetCities: campaign.targetCities,
      targetPincodes: campaign.targetPincodes,
      fallbackRegions: campaign.targetRegions,
    })

    const campaignWithMetrics = {
      ...campaign,
      targetCategoryNames,
      targetRegionNames,
      spent: parseFloat(totalSpent.toFixed(2)),
      impressions: totalImpressions,
      clicks: totalClicks,
      conversions: totalConversions,
      ctr: parseFloat(ctr.toFixed(2)),
      costPerClick: parseFloat(costPerClick.toFixed(2)),
      costPerConversion: parseFloat(costPerConversion.toFixed(2)),
      remainingBudget: parseFloat((campaign.budget - totalSpent).toFixed(2)),
      ads: adsWithMetrics,
      placements: campaign.adPlacements.map((placement) => ({
        id: placement.id,
        adSpaceName: placement.adSpace.name,
        publisherName: placement.adSpace.publisher.websiteName,
        publisherUrl: placement.adSpace.publisher.websiteUrl,
        impressions: placement.impressions,
        clicks: placement.clicks,
        conversions: placement.conversions,
        cost: placement.cost,
        isActive: placement.isActive,
      })),
      advertiser: undefined, // Remove sensitive data
      adPlacements: undefined, // Remove to avoid duplication
    }

    return NextResponse.json({
      campaign: campaignWithMetrics,
    })
  } catch (error) {
    console.error("Campaign details error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}

async function resolveTargetRegionNames({
  geoTargetingType,
  targetCountries,
  targetStates,
  targetCities,
  targetPincodes,
  fallbackRegions,
}: {
  geoTargetingType: string
  targetCountries: string[]
  targetStates: string[]
  targetCities: string[]
  targetPincodes: string[]
  fallbackRegions: string[]
}) {
  if (geoTargetingType === "GLOBAL") return ["Global"]

  if (geoTargetingType === "COUNTRY" && targetCountries.length) {
    const countries = await prisma.country.findMany({
      where: { id: { in: targetCountries } },
      select: { id: true, name: true },
    })
    const names = new Map(countries.map((country) => [country.id, country.name]))
    return targetCountries.map((id) => names.get(id) || id)
  }

  if (geoTargetingType === "STATE" && targetStates.length) {
    const states = await prisma.state.findMany({
      where: { id: { in: targetStates } },
      select: { id: true, name: true },
    })
    const names = new Map(states.map((state) => [state.id, state.name]))
    return targetStates.map((id) => names.get(id) || id)
  }

  if (geoTargetingType === "CITY" && targetCities.length) {
    const cities = await prisma.city.findMany({
      where: { id: { in: targetCities } },
      select: { id: true, name: true },
    })
    const names = new Map(cities.map((city) => [city.id, city.name]))
    return targetCities.map((id) => names.get(id) || id)
  }

  if (geoTargetingType === "PINCODE" && targetPincodes.length) return targetPincodes

  return fallbackRegions.length ? fallbackRegions : ["Global"]
}

// PUT /api/advertiser/campaigns/[id] - Update campaign
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    const body = await request.json()
    const validatedData = campaignUpdateSchema.parse(body)

    // Get campaign and verify ownership
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        advertiser: {
          include: {
            user: true,
          },
        },
      },
    })

    if (!campaign) {
      return NextResponse.json(
        { message: "Campaign not found" },
        { status: 404 }
      )
    }

    // Check if user owns this campaign
    if (campaign.advertiser.user.id !== session.user.id) {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      )
    }

    // Check if campaign can be updated (not if it's completed or cancelled)
    if (campaign.status === "COMPLETED" || campaign.status === "CANCELLED") {
      return NextResponse.json(
        { message: "Cannot update completed or cancelled campaigns" },
        { status: 400 }
      )
    }

    const geoTargetingType = validatedData.geoTargetingType || campaign.geoTargetingType || "GLOBAL"

    if (geoTargetingType === "COUNTRY" && !validatedData.targetCountries?.length) {
      return NextResponse.json({ message: "Select at least one country" }, { status: 400 })
    }

    if (geoTargetingType === "STATE" && !validatedData.targetStates?.length) {
      return NextResponse.json({ message: "Select at least one state" }, { status: 400 })
    }

    if (geoTargetingType === "CITY" && !validatedData.targetCities?.length) {
      return NextResponse.json({ message: "Select at least one city" }, { status: 400 })
    }

    if (geoTargetingType === "PINCODE" && !validatedData.targetPincodes?.length) {
      return NextResponse.json({ message: "Select at least one pincode" }, { status: 400 })
    }

    if (validatedData.targetCategories?.length) {
      const activeCategories = await prisma.category.count({
        where: {
          id: { in: validatedData.targetCategories },
          isActive: true,
        },
      })

      if (activeCategories !== validatedData.targetCategories.length) {
        return NextResponse.json(
          { message: "One or more selected categories are unavailable" },
          { status: 400 }
        )
      }
    }

    const targetRegions = await resolveTargetRegionNames({
      geoTargetingType,
      targetCountries: validatedData.targetCountries ?? campaign.targetCountries,
      targetStates: validatedData.targetStates ?? campaign.targetStates,
      targetCities: validatedData.targetCities ?? campaign.targetCities,
      targetPincodes: validatedData.targetPincodes ?? campaign.targetPincodes,
      fallbackRegions: validatedData.targetRegions ?? campaign.targetRegions,
    })

    // Update campaign
    const updatedCampaign = await prisma.campaign.update({
      where: { id },
      data: {
        ...(validatedData.name && { name: validatedData.name }),
        ...(validatedData.description !== undefined && { description: validatedData.description }),
        ...(validatedData.budget && { budget: validatedData.budget }),
        ...(validatedData.dailyBudget && { dailyBudget: validatedData.dailyBudget }),
        ...(validatedData.pricingModel && { pricingModel: validatedData.pricingModel as PricingModel }),
        ...(validatedData.bidAmount && { bidAmount: validatedData.bidAmount }),
        ...(validatedData.targetRegions && { targetRegions }),
        ...(validatedData.targetCategories && { targetCategories: validatedData.targetCategories }),
        ...(validatedData.startDate && { startDate: new Date(validatedData.startDate) }),
        ...(validatedData.endDate !== undefined && { endDate: validatedData.endDate ? new Date(validatedData.endDate) : null }),
        ...(validatedData.frequencyCap && { frequencyCap: validatedData.frequencyCap }),
        ...(validatedData.frequencyPeriod && { frequencyPeriod: validatedData.frequencyPeriod }),
        ...(validatedData.geoTargetingType && { geoTargetingType }),
        ...(validatedData.targetCountries && { targetCountries: validatedData.targetCountries }),
        ...(validatedData.targetStates && { targetStates: validatedData.targetStates }),
        ...(validatedData.targetCities && { targetCities: validatedData.targetCities }),
        ...(validatedData.targetPincodes && { targetPincodes: validatedData.targetPincodes }),
        updatedAt: new Date(),
      },
    })

    return NextResponse.json({
      message: "Campaign updated successfully",
      campaign: updatedCampaign,
    })
  } catch (error) {
    console.error("Campaign update error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Invalid request data", errors: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/advertiser/campaigns/[id] - Delete campaign
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    // Get campaign and verify ownership
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        advertiser: {
          include: {
            user: true,
          },
        },
      },
    })

    if (!campaign) {
      return NextResponse.json(
        { message: "Campaign not found" },
        { status: 404 }
      )
    }

    // Check if user owns this campaign
    if (campaign.advertiser.user.id !== session.user.id) {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      )
    }

    // Check if campaign can be deleted (only draft campaigns)
    if (campaign.status !== "DRAFT") {
      return NextResponse.json(
        { message: "Only draft campaigns can be deleted. Use cancel instead." },
        { status: 400 }
      )
    }

    // Delete campaign (this will cascade delete ads and placements)
    await prisma.campaign.delete({
      where: { id },
    })

    return NextResponse.json({
      message: "Campaign deleted successfully",
    })
  } catch (error) {
    console.error("Campaign deletion error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}
