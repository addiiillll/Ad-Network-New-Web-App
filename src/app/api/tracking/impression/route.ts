import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { headers } from "next/headers"
import { parseTrackingId, getClientIP, sanitizeUserAgent, sanitizeReferrer } from "@/lib/tracking-utils"
import { FrequencyManager } from "@/lib/frequency/frequency-manager"
import { fraudPrevention } from "@/lib/fraud-prevention"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const trackingId = searchParams.get("id")

    if (!trackingId) {
      return NextResponse.json(
        { error: "Missing tracking ID" },
        { status: 400 }
      )
    }

    // Parse tracking ID to extract campaign, ad, and ad space info
    const trackingData = parseTrackingId(trackingId)
    if (!trackingData) {
      return NextResponse.json(
        { error: "Invalid tracking ID" },
        { status: 400 }
      )
    }

    // Get client information
    const headersList = await headers()
    const ipAddress = getClientIP(request)
    const userAgent = sanitizeUserAgent(headersList.get("user-agent") || "")
    const referrer = sanitizeReferrer(headersList.get("referer") || "")

    // Record the impression
    await recordImpression({
      campaignId: trackingData.campaignId,
      adId: trackingData.adId,
      adSpaceId: trackingData.adSpaceId,
      ipAddress,
      userAgent,
      referrer,
      timestamp: new Date(),
    })

    // Record frequency tracking
    const frequencyManager = FrequencyManager.getInstance()
    await frequencyManager.recordImpression({
      campaignId: trackingData.campaignId,
      adId: trackingData.adId,
      adSpaceId: trackingData.adSpaceId,
      ipAddress,
      userAgent,
      deviceType: getDeviceType(userAgent)
    })

    // Return a 1x1 transparent pixel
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
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    })
  } catch (error) {
    console.error("Impression tracking error:", error)
    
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
  // Support POST requests for impression tracking
  try {
    const body = await request.json()
    const { trackingId, metadata } = body

    if (!trackingId) {
      return NextResponse.json(
        { error: "Missing tracking ID" },
        { status: 400 }
      )
    }

    const trackingData = parseTrackingId(trackingId)
    if (!trackingData) {
      return NextResponse.json(
        { error: "Invalid tracking ID" },
        { status: 400 }
      )
    }

    const headersList = await headers()
    const ipAddress = getClientIP(request)
    const userAgent = sanitizeUserAgent(headersList.get("user-agent") || "")
    const referrer = sanitizeReferrer(headersList.get("referer") || "")

    await recordImpression({
      campaignId: trackingData.campaignId,
      adId: trackingData.adId,
      adSpaceId: trackingData.adSpaceId,
      ipAddress,
      userAgent,
      referrer,
      timestamp: new Date(),
      metadata,
    })

    return NextResponse.json({ success: true }, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      }
    })
  } catch (error) {
    console.error("Impression tracking error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { 
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        }
      }
    )
  }
}



interface ImpressionData {
  campaignId: string
  adId: string
  adSpaceId: string
  ipAddress: string
  userAgent: string
  referrer: string
  timestamp: Date
  metadata?: any
}

async function recordImpression(data: ImpressionData): Promise<void> {
  try {
    // Skip recording for fallback ads
    if (data.campaignId === "fallback") {
      console.log("Fallback impression recorded")
      return
    }

    // Fraud prevention check for impressions
    const fraudCheck = await fraudPrevention.validateImpression({
      adId: data.adId,
      adSpaceId: data.adSpaceId,
      campaignId: data.campaignId,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      timestamp: data.timestamp,
    })

    if (!fraudCheck.isValid) {
      console.warn(`🚫 FRAUDULENT IMPRESSION: ${fraudCheck.reason}`, {
        adId: data.adId,
        campaignId: data.campaignId,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        riskScore: fraudCheck.riskScore,
        timestamp: data.timestamp
      })
      // Don't record fraudulent impressions
      return
    }

    // Resolve campaign (for CPM billing) before building the transaction.
    const campaign = await prisma.campaign.findUnique({
      where: { id: data.campaignId },
    })

    const isCPM = campaign?.pricingModel === "CPM"
    const cost = isCPM ? campaign!.bidAmount / 1000 : 0 // CPM is per 1000 impressions
    const publisherRevenue = cost * 0.7 // 70% revenue share to publisher

    // For CPM we credit the publisher, so resolve its id up front.
    let publisherId: string | null = null
    if (isCPM) {
      const adSpace = await prisma.adSpace.findUnique({
        where: { id: data.adSpaceId },
        select: { publisherId: true },
      })
      publisherId = adSpace?.publisherId ?? null
    }

    const { CampaignAnalyticsService } = await import("@/lib/analytics/campaign-analytics")

    // All financial mutations for this impression run atomically so a partial
    // failure can never credit the publisher without debiting the advertiser (or
    // vice versa). The unique (campaignId, adId, adSpaceId) constraint lets the
    // placement upsert collapse the former find→create/update + revenue/cost
    // update into a single race-safe write.
    const ops: any[] = [
      prisma.adPlacement.upsert({
        where: {
          campaignId_adId_adSpaceId: {
            campaignId: data.campaignId,
            adId: data.adId,
            adSpaceId: data.adSpaceId,
          },
        },
        create: {
          campaignId: data.campaignId,
          adId: data.adId,
          adSpaceId: data.adSpaceId,
          isActive: true,
          impressions: 1,
          clicks: 0,
          conversions: 0,
          revenue: publisherRevenue,
          cost,
        },
        update: {
          impressions: { increment: 1 },
          revenue: { increment: publisherRevenue },
          cost: { increment: cost },
        },
      }),
      CampaignAnalyticsService.buildImpressionAnalytics({
        campaignId: data.campaignId,
        bidAmount: cost,
      }),
    ]

    if (isCPM && publisherId) {
      ops.push(
        prisma.publisherProfile.update({
          where: { id: publisherId },
          data: { balance: { increment: publisherRevenue } },
        })
      )
      ops.push(
        prisma.advertiserProfile.update({
          where: { id: campaign!.advertiserId },
          data: { balance: { decrement: cost } },
        })
      )
    }

    await prisma.$transaction(ops)

    // Broadcast real-time update (non-DB, after the billing transaction commits)
    if (isCPM) {
      try {
        const { broadcastUpdate } = await import("@/lib/realtime/broadcast")
        broadcastUpdate({
          type: "impression",
          campaignId: data.campaignId,
          adSpaceId: data.adSpaceId,
          cost,
          revenue: publisherRevenue,
          pricingModel: "CPM"
        })
      } catch (error) {
        console.error("Error broadcasting impression update:", error)
      }
    }

    // Log valid impression for analytics
    console.log(`✅ Valid impression recorded (Risk: ${fraudCheck.riskScore.toFixed(2)}):`, {
      campaignId: data.campaignId,
      adId: data.adId,
      adSpaceId: data.adSpaceId,
      ipAddress: data.ipAddress,
      timestamp: data.timestamp,
    })

    // In a real implementation, you might also:
    // 1. Store detailed impression data in a separate analytics table
    // 2. Send to a real-time analytics service
    // 3. Update campaign daily/hourly metrics
    // 4. Trigger fraud detection algorithms
    // 5. Update bidding algorithm performance data
  } catch (error) {
    console.error("Failed to record impression:", error)
    // Don't throw error to avoid breaking the tracking pixel
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  })
}

/**
 * Detect device type from user agent
 */
function getDeviceType(userAgent: string): string {
  const isMobile = /Mobile|Android|iPhone/i.test(userAgent)
  const isTablet = /iPad|Tablet/i.test(userAgent)

  if (isTablet) return "tablet"
  if (isMobile) return "mobile"
  return "desktop"
}
