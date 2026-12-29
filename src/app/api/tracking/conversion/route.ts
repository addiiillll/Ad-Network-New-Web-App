import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  verifyTrackingId,
  isFallbackTrackingId,
  isUniqueViolation,
  type TrackingData,
} from "@/lib/tracking-utils"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const trackingId = searchParams.get("id")
    const conversionValue = searchParams.get("value")
    const conversionType = searchParams.get("type") || "purchase"

    if (!trackingId) {
      return NextResponse.json(
        { error: "Missing tracking ID" },
        { status: 400 }
      )
    }

    if (!isFallbackTrackingId(trackingId)) {
      const check = verifyTrackingId(trackingId, "CONVERSION")
      if (!check.valid) {
        return NextResponse.json(
          { error: "Invalid tracking ID" },
          { status: 400 }
        )
      }

      await recordConversion({
        ...check.data,
        trackingId,
        conversionType,
        conversionValue: conversionValue ? parseFloat(conversionValue) : undefined,
      })
    }

    // Return a 1x1 transparent pixel for conversion tracking
    const pixel = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
      "base64"
    )

    return new NextResponse(pixel, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Length": pixel.length.toString(),
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Expires": "0",
      },
    })
  } catch (error) {
    console.error("Conversion tracking error:", error)
    
    // Still return a pixel even if tracking fails
    const pixel = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
      "base64"
    )

    return new NextResponse(pixel, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Length": pixel.length.toString(),
      },
    })
  }
}

export async function POST(request: NextRequest) {
  // Support POST requests for conversion tracking
  try {
    const body = await request.json()
    const { trackingId, conversionType, conversionValue } = body

    if (!trackingId) {
      return NextResponse.json(
        { error: "Missing tracking ID" },
        { status: 400 }
      )
    }

    if (!isFallbackTrackingId(String(trackingId))) {
      const check = verifyTrackingId(trackingId, "CONVERSION")
      if (!check.valid) {
        return NextResponse.json(
          { error: "Invalid tracking ID" },
          { status: 400 }
        )
      }

      await recordConversion({
        ...check.data,
        trackingId,
        conversionType: conversionType || "purchase",
        conversionValue,
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Conversion tracking error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}


interface ConversionData extends TrackingData {
  trackingId: string
  conversionType: string
  conversionValue?: number
}

async function recordConversion(data: ConversionData): Promise<void> {
  try {
    // A conversion only counts when this same served ad got a valid click.
    const click = await prisma.clickTracking.findUnique({
      where: { trackingId: data.trackingId },
      select: { isFraudulent: true, isValidated: true, publisherId: true, advertiserId: true },
    })

    if (!click || click.isFraudulent || !click.isValidated) {
      console.warn("Conversion ignored, no valid click for this ad:", data.serveId)
      return
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id: data.campaignId },
      select: { bidAmount: true, pricingModel: true },
    })

    if (!campaign) {
      console.error("Campaign not found for conversion tracking:", data.campaignId)
      return
    }

    // Only CPA (Cost Per Acquisition) campaigns pay for conversions
    const isCPA = campaign.pricingModel === "CPA"
    const cost = isCPA ? campaign.bidAmount : 0
    const publisherRevenue = cost * 0.7 // 70% revenue share to publisher

    const { CampaignAnalyticsService } = await import("@/lib/analytics/campaign-analytics")

    // One transaction, so a partial failure can never pay the publisher without
    // charging the advertiser. The tracking_events row goes first: if this ID
    // was already counted it fails and nothing is billed.
    const ops: any[] = [
      prisma.trackingEvent.create({
        data: { serveId: data.serveId, type: "CONVERSION" },
      }),
      prisma.adPlacement.update({
        where: {
          campaignId_adId_adSpaceId: {
            campaignId: data.campaignId,
            adId: data.adId,
            adSpaceId: data.adSpaceId,
          },
        },
        data: {
          conversions: { increment: 1 },
          revenue: { increment: publisherRevenue },
          cost: { increment: cost },
        },
      }),
      CampaignAnalyticsService.buildConversionAnalytics({
        campaignId: data.campaignId,
        spend: cost,
      }),
    ]

    if (isCPA) {
      ops.push(
        prisma.publisherProfile.update({
          where: { id: click.publisherId },
          data: { balance: { increment: publisherRevenue } },
        }),
        prisma.advertiserProfile.update({
          where: { id: click.advertiserId },
          data: { balance: { decrement: cost } },
        })
      )
    }

    await prisma.$transaction(ops)

    // Broadcast real-time update (non-DB, after the billing transaction commits)
    if (isCPA) {
      try {
        const { broadcastUpdate } = await import("@/lib/realtime/broadcast")
        broadcastUpdate({
          type: "conversion",
          campaignId: data.campaignId,
          adSpaceId: data.adSpaceId,
          cost,
          revenue: publisherRevenue,
          pricingModel: "CPA",
          conversionValue: data.conversionValue
        })
      } catch (error) {
        console.error("Error broadcasting conversion update:", error)
      }
    }

    // Log for analytics
    console.log("Conversion recorded:", {
      campaignId: data.campaignId,
      adId: data.adId,
      adSpaceId: data.adSpaceId,
      conversionType: data.conversionType,
      conversionValue: data.conversionValue,
    })
  } catch (error) {
    if (isUniqueViolation(error)) {
      console.log("Duplicate conversion ignored:", data.serveId)
      return
    }
    console.error("Failed to record conversion:", error)
    // Don't throw error to avoid breaking the tracking pixel
  }
}
