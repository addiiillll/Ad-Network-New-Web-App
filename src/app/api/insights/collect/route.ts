import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createHash } from "crypto"
import { generateSessionHash, detectBot, getDeviceType, getBrowserFamily, getOSFamily } from "@/lib/stealth-analytics"
import { readVisitorGeo } from "@/lib/visitor-location"

export async function POST(request: NextRequest) {
  try {
    console.log('Insights collect: Starting request processing')
    
    const body = await request.json()
    console.log('Insights collect: Body parsed', { bodyKeys: Object.keys(body) })
    
    const { i: visitId, u: pageUrl, r: referrerDomain, h: duration, d: scrollDepth, w: screenWidth, t: hour } = body

    if (!pageUrl) {
      console.log('Insights collect: No pageUrl provided')
      return new NextResponse('Invalid data', { 
        status: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }
      })
    }
    
    console.log('Insights collect: PageUrl found', { pageUrl })

    // Get client info
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1'
    const userAgent = request.headers.get('user-agent') || ''
    const origin = request.headers.get('origin') || new URL(pageUrl).origin

    // Find verification by domain (allow unverified domains for initial setup)
    console.log('Insights collect: Parsing domain from URL')
    const domain = new URL(pageUrl).hostname
    console.log('Insights collect: Domain extracted', { domain })
    
    const verification = await prisma.domainVerification.findFirst({
      where: { 
        domain: { contains: domain }
      }
    })
    console.log('Insights collect: Verification lookup complete', { found: !!verification })

    if (!verification) {
      console.log('Insights collect: Domain not found in database')
      return new NextResponse('Domain not found', { 
        status: 403,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }
      })
    }

    // Generate anonymous session hash
    const sessionHash = generateSessionHash(ip, userAgent)
    
    // Detect device and browser info
    const isBot = detectBot(userAgent)
    const deviceType = getDeviceType(userAgent)
    const browserFamily = getBrowserFamily(userAgent)
    const osFamily = getOSFamily(userAgent)

    // Where the visitor is, from Vercel's headers (null when unknown)
    const { country, region } = readVisitorGeo(request.headers)

    // What changes while the visitor stays on the page
    const progress = {
      viewDuration: duration || 0,
      scrollDepth: scrollDepth || 0,
    }
    const insight = {
      publisherId: verification.publisherId,
      verificationId: verification.id,
      sessionHash,
      pageUrl,
      referrerDomain: referrerDomain || null,
      countryCode: country ?? null,
      regionCode: region ?? null,
      deviceType,
      browserFamily,
      osFamily,
      ...progress,
      isBot,
      hour: hour ?? new Date().getHours(),
      dayOfWeek: new Date().getDay(),
    }

    // Store traffic insight. Later sends of the same visit update its row.
    const id = getVisitRowId(verification.id, visitId)
    if (id) {
      await prisma.trafficInsights.upsert({
        where: { id },
        create: { id, ...insight },
        update: progress,
      })
    } else {
      // Browsers that still have the older script cached send no visit id
      await prisma.trafficInsights.create({ data: insight })
    }

    console.log('Insights collect: Traffic insight stored successfully')
    
    // Update real-time metrics (async)
    updatePublisherMetrics(verification.publisherId).catch(err => {
      console.error('Update metrics error:', err)
    })
    
    // Check for traffic verification (async) - skip for now to avoid errors
    // checkTrafficVerification(verification.publisherId).catch(console.error)

    return new NextResponse('OK', { 
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  } catch (error) {
    console.error('Analytics collection error:', error)
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace')
    return new NextResponse('Error', { 
      status: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    },
  })
}

// Row id for one visit. Hashed together with the site, so a visit id sent by a
// browser can never point at another site's rows.
function getVisitRowId(verificationId: string, visitId: unknown): string | undefined {
  if (typeof visitId !== "string" || !/^[\w-]{16,64}$/.test(visitId)) return undefined
  return createHash("sha256").update(`${verificationId}:${visitId}`).digest("hex").slice(0, 32)
}

// Background function to update publisher metrics
async function updatePublisherMetrics(publisherId: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Get today's insights
  const insights = await prisma.trafficInsights.findMany({
    where: {
      publisherId,
      timestamp: { gte: today }
    }
  })

  if (insights.length === 0) return

  // Calculate metrics
  const totalViews = insights.length
  const uniqueSessions = new Set(insights.map(i => i.sessionHash)).size
  const avgDuration = insights.reduce((sum, i) => sum + i.viewDuration, 0) / totalViews
  const avgScrollDepth = insights.reduce((sum, i) => sum + i.scrollDepth, 0) / totalViews
  const botTraffic = (insights.filter(i => i.isBot).length / totalViews) * 100
  const organicTraffic = (insights.filter(i => !i.referrerDomain || i.referrerDomain === '').length / totalViews) * 100
  
  // Calculate bounce rate (sessions with < 30 seconds and < 25% scroll)
  const bounces = insights.filter(i => i.viewDuration < 30 && i.scrollDepth < 25).length
  const bounceRate = (bounces / totalViews) * 100

  // Find peak hour
  const hourCounts = insights.reduce((acc, i) => {
    acc[i.hour] = (acc[i.hour] || 0) + 1
    return acc
  }, {} as Record<number, number>)
  
  const peakHour = Object.entries(hourCounts).reduce((a, b) => 
    hourCounts[parseInt(a[0])] > hourCounts[parseInt(b[0])] ? a : b
  )[0]

  // Top countries
  const countryCounts = insights.reduce((acc, i) => {
    if (i.countryCode) {
      acc[i.countryCode] = (acc[i.countryCode] || 0) + 1
    }
    return acc
  }, {} as Record<string, number>)

  const topCountries = Object.entries(countryCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([country, count]) => ({ country, count }))

  // Calculate quality score
  const qualityScore = Math.round(
    Math.min(100, 
      (avgDuration / 120) * 25 + // Duration score
      (avgScrollDepth / 100) * 25 + // Scroll score
      (1 - bounceRate / 100) * 25 + // Bounce rate score
      Math.max(0, 25 - (botTraffic / 100) * 25) // Bot penalty
    )
  )

  // Upsert metrics
  await prisma.publisherMetrics.upsert({
    where: {
      publisherId_date: {
        publisherId,
        date: today
      }
    },
    update: {
      totalViews,
      uniqueSessions,
      avgDuration,
      avgScrollDepth,
      bounceRate,
      qualityScore,
      botTraffic,
      organicTraffic,
      peakHour: parseInt(peakHour),
      peakViews: hourCounts[parseInt(peakHour)],
      topCountries,
    },
    create: {
      publisherId,
      date: today,
      totalViews,
      uniqueSessions,
      avgDuration,
      avgScrollDepth,
      bounceRate,
      qualityScore,
      botTraffic,
      organicTraffic,
      peakHour: parseInt(peakHour),
      peakViews: hourCounts[parseInt(peakHour)],
      topCountries,
    }
  })
}

// Background function to check traffic verification
async function checkTrafficVerification(publisherId: string) {
  try {
    const { TrafficVerificationService } = await import("@/lib/traffic-verification")
    const needsVerification = await TrafficVerificationService.needsVerification(publisherId)
    
    if (needsVerification) {
      console.log(`Running automatic traffic verification for publisher: ${publisherId}`)
      const result = await TrafficVerificationService.verifyPublisherTraffic(publisherId)
      
      if (result.success) {
        console.log(`Traffic verification completed for ${publisherId}:`, {
          verified: result.isVerified,
          discrepancy: result.discrepancy,
          actualTier: result.actualTier,
          claimedTier: result.claimedTier
        })
      }
    }
  } catch (error) {
    console.error("Automatic traffic verification error:", error)
  }
}