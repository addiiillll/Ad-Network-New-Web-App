import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { EnhancedClickTracker } from "@/lib/tracking/enhanced-click-tracker"
import { headers } from "next/headers"
import { fraudPrevention } from "@/lib/fraud-prevention"
import { clickTrackingLimiter, getClientIP } from "@/lib/rate-limiter"
import { parseTrackingId, sanitizeUserAgent, sanitizeReferrer } from "@/lib/tracking-utils"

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

    // Rate limiting check
    const rateLimit = await clickTrackingLimiter.checkLimit(ipAddress)
    if (!rateLimit.allowed) {
      console.log(`Click rate limit exceeded for IP: ${ipAddress}`)
      return redirectToAppHome(request)
    }

    // Record the click
    const clickUrl = await recordClick({
      trackingId,
      campaignId: trackingData.campaignId,
      adId: trackingData.adId,
      adSpaceId: trackingData.adSpaceId,
      ipAddress,
      userAgent,
      referrer,
      timestamp: new Date(),
    })

    // Redirect only to the destination stored on the tracked ad.
    const finalUrl = toSafeRedirectUrl(clickUrl, request)
    
    return NextResponse.redirect(finalUrl, {
      status: 302,
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Expires": "0",
      },
    })
  } catch (error) {
    console.error("Click tracking error:", error)
    
    // Redirect to homepage if tracking fails
    return redirectToAppHome(request)
  }
}

export async function POST(request: NextRequest) {
  // Support POST requests for click tracking (for AJAX calls)
  try {
    // First try to get tracking ID from URL parameters
    const { searchParams } = new URL(request.url)
    let trackingId = searchParams.get("id")
    let metadata = {}

    // If no URL parameter, try to parse JSON body
    if (!trackingId) {
      try {
        const body = await request.json()
        trackingId = body.trackingId
        metadata = body.metadata || {}
      } catch (jsonError) {
        // If JSON parsing fails, return error
        return NextResponse.json(
          { error: "Missing tracking ID in URL parameter or request body" },
          { status: 400 }
        )
      }
    }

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
    const userAgent = headersList.get("user-agent") || ""
    const referrer = headersList.get("referer") || ""

    // Rate limiting check
    const rateLimit = await clickTrackingLimiter.checkLimit(ipAddress)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded" },
        { status: 429 }
      )
    }

    // Get campaign and ad information for enhanced tracking
    const campaign = await prisma.campaign.findUnique({
      where: { id: trackingData.campaignId },
      include: { advertiser: true }
    })

    const ad = await prisma.ad.findUnique({
      where: { id: trackingData.adId }
    })

    const adSpace = await prisma.adSpace.findUnique({
      where: { id: trackingData.adSpaceId },
      include: { publisher: true }
    })

    if (!campaign || !ad || !adSpace) {
      return NextResponse.json(
        { error: "Invalid tracking data" },
        { status: 404 }
      )
    }

    // Use Enhanced Click Tracker for comprehensive tracking
    const clickTracker = EnhancedClickTracker.getInstance()

    const trackingResult = await clickTracker.trackClick({
      campaignId: trackingData.campaignId,
      adId: trackingData.adId,
      adSpaceId: trackingData.adSpaceId,
      publisherId: adSpace.publisherId,
      advertiserId: campaign.advertiserId,
      ipAddress,
      userAgent,
      referrer,
      destinationUrl: ad.clickUrl,
      bidAmount: campaign.bidAmount
    })

    if (!trackingResult.success) {
      return NextResponse.json({
        success: false,
        error: trackingResult.fraudReason || "Click tracking failed",
        isFraudulent: trackingResult.isFraudulent
      }, { status: trackingResult.isFraudulent ? 403 : 500 })
    }

    return NextResponse.json({
      success: true,
      clickUrl: ad.clickUrl,
      trackingId: trackingResult.trackingId,
      publisherRevenue: trackingResult.publisherRevenue,
      platformRevenue: trackingResult.platformRevenue
    }, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      }
    })
  } catch (error) {
    console.error("Click tracking error:", error)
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

interface ClickData {
  trackingId: string
  campaignId: string
  adId: string
  adSpaceId: string
  ipAddress: string
  userAgent: string
  referrer: string
  timestamp: Date
  metadata?: any
}

async function recordClick(data: ClickData): Promise<string> {
  let destinationUrl = "/"

  try {
    // Handle fallback clicks
    if (data.campaignId === "fallback") {
      console.log("Fallback click recorded")
      return `${process.env.NEXT_PUBLIC_APP_URL}/auth/signup?role=advertiser`
    }

    // Resolve the advertiser destination before tracking checks.
    // User navigation should still work even if tracking/billing validation fails.
    const ad = await prisma.ad.findUnique({
      where: { id: data.adId },
      select: { clickUrl: true }
    })

    if (!ad) {
      console.error("Ad not found for click tracking:", data.adId)
      return destinationUrl
    }

    destinationUrl = ad.clickUrl

    const existingClick = await prisma.clickTracking.findUnique({
      where: { trackingId: data.trackingId }
    })

    if (existingClick) {
      console.log("Duplicate click tracking request ignored:", data.trackingId)
      return existingClick.destinationUrl || destinationUrl
    }

    // Fraud prevention check
    const fraudCheck = await fraudPrevention.validateClick({
      adId: data.adId,
      adSpaceId: data.adSpaceId,
      campaignId: data.campaignId,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      timestamp: data.timestamp,
    })

    if (!fraudCheck.isValid) {
      console.warn(`🚫 FRAUD DETECTED: ${fraudCheck.reason}`, {
        adId: data.adId,
        campaignId: data.campaignId,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        riskScore: fraudCheck.riskScore,
        timestamp: data.timestamp
      })
      
      // Log fraudulent click to database for analysis when relation IDs are available.
      try {
        const [campaign, adSpace] = await Promise.all([
          prisma.campaign.findUnique({ where: { id: data.campaignId }, select: { advertiserId: true } }),
          prisma.adSpace.findUnique({ where: { id: data.adSpaceId }, select: { publisherId: true } })
        ])

        if (campaign && adSpace) {
          await prisma.clickTracking.create({
            data: {
              trackingId: `fraud_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              campaignId: data.campaignId,
              adId: data.adId,
              adSpaceId: data.adSpaceId,
              publisherId: adSpace.publisherId,
              advertiserId: campaign.advertiserId,
              ipAddress: data.ipAddress,
              userAgent: data.userAgent,
              referrer: data.referrer,
              destinationUrl,
              isFraudulent: true,
              fraudReason: fraudCheck.reason,
              bidAmount: 0,
              publisherRevenue: 0,
              platformRevenue: 0,
            }
          })
        }
      } catch (dbError) {
        console.error("Failed to log fraudulent click:", dbError)
      }
      
      // Do not bill fraudulent clicks, but still let the user reach the advertised page.
      return destinationUrl
    }

    const [campaign, adSpace] = await Promise.all([
      prisma.campaign.findUnique({
        where: { id: data.campaignId },
        select: {
          advertiserId: true,
          bidAmount: true,
          pricingModel: true
        }
      }),
      prisma.adSpace.findUnique({
        where: { id: data.adSpaceId },
        select: { publisherId: true }
      })
    ])

    if (!campaign || !adSpace) {
      console.error("Campaign or ad space not found for click tracking:", {
        campaignId: data.campaignId,
        adSpaceId: data.adSpaceId
      })
      return destinationUrl
    }

    const isCPC = campaign.pricingModel === "CPC"
    const cost = isCPC ? campaign.bidAmount : 0
    const publisherRevenue = cost * 0.7
    const platformRevenue = cost * 0.3

    const { CampaignAnalyticsService } = await import("@/lib/analytics/campaign-analytics")

    // All financial mutations for this click run atomically so a partial failure
    // can never credit the publisher without debiting the advertiser (or record a
    // click without its spend). The unique (campaignId, adId, adSpaceId)
    // constraint lets the placement upsert collapse the former find→create/update
    // + revenue/cost update into a single race-safe write. The unique trackingId
    // on clickTracking (plus the dedup check above) is the idempotency guard.
    const ops: any[] = [
      prisma.clickTracking.create({
        data: {
          trackingId: data.trackingId,
          campaignId: data.campaignId,
          adId: data.adId,
          adSpaceId: data.adSpaceId,
          publisherId: adSpace.publisherId,
          advertiserId: campaign.advertiserId,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
          referrer: data.referrer,
          destinationUrl,
          isFraudulent: false,
          isValidated: true,
          bidAmount: campaign.bidAmount,
          publisherRevenue,
          platformRevenue,
          deviceType: getDeviceType(data.userAgent),
        }
      }),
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
          impressions: 0,
          clicks: 1,
          conversions: 0,
          revenue: publisherRevenue,
          cost,
        },
        update: {
          clicks: { increment: 1 },
          revenue: { increment: publisherRevenue },
          cost: { increment: cost },
        },
      }),
      CampaignAnalyticsService.buildClickAnalytics({
        campaignId: data.campaignId,
        isFraudulent: false,
        spend: cost,
      }),
    ]

    if (isCPC) {
      ops.push(
        prisma.publisherProfile.update({
          where: { id: adSpace.publisherId },
          data: { balance: { increment: publisherRevenue } },
        })
      )
      ops.push(
        prisma.advertiserProfile.update({
          where: { id: campaign.advertiserId },
          data: { balance: { decrement: cost } },
        })
      )
    }

    await prisma.$transaction(ops)

    // Recompute derived daily metrics (ctr/cpc) after the billing commits, and
    // broadcast the real-time update. Neither is a financial mutation.
    await CampaignAnalyticsService.refreshDailyMetrics(data.campaignId)

    if (isCPC) {
      try {
        const { broadcastUpdate } = await import("@/lib/realtime/broadcast")
        broadcastUpdate({
          type: "click",
          campaignId: data.campaignId,
          adSpaceId: data.adSpaceId,
          cost,
          revenue: publisherRevenue,
          pricingModel: "CPC"
        })
      } catch (error) {
        console.error("Error broadcasting click update:", error)
      }
    }

    // Log valid click for analytics
    console.log(`✅ Valid click recorded (Risk: ${fraudCheck.riskScore.toFixed(2)}):`, {
      campaignId: data.campaignId,
      adId: data.adId,
      adSpaceId: data.adSpaceId,
      clickUrl: destinationUrl,
      ipAddress: data.ipAddress,
      timestamp: data.timestamp,
    })

    // In a real implementation, you might also:
    // 1. Store detailed click data in a separate analytics table
    // 2. Send to a real-time analytics service
    // 3. Update campaign performance metrics
    // 4. Trigger conversion tracking
    // 5. Update bidding algorithm performance data
    // 6. Check for click fraud

    return destinationUrl
  } catch (error) {
    console.error("Failed to record click:", error)
    return destinationUrl
  }
}

function getDeviceType(userAgent: string): string {
  const isMobile = /Mobile|Android|iPhone/i.test(userAgent)
  const isTablet = /iPad|Tablet/i.test(userAgent)

  if (isTablet) return "tablet"
  if (isMobile) return "mobile"
  return "desktop"
}

function redirectToAppHome(request: NextRequest) {
  return NextResponse.redirect(new URL("/", request.url), { status: 302 })
}

function toSafeRedirectUrl(url: string | undefined, request: NextRequest): string {
  if (!url || url === "/") {
    return new URL("/", request.url).toString()
  }

  try {
    const parsed = new URL(url)
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString()
    }
  } catch (error) {
    return new URL("/", request.url).toString()
  }

  return new URL("/", request.url).toString()
}
