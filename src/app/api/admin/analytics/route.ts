import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    // Only admins can access publisher analytics
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const publisherId = searchParams.get('publisherId')
    const days = parseInt(searchParams.get('days') || '7')

    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    if (publisherId) {
      // Get specific publisher analytics
      const publisher = await prisma.publisherProfile.findUnique({
        where: { id: publisherId },
        include: {
          user: { select: { name: true, email: true } },
          domainVerification: true,
          category: { select: { name: true } },
        },
      })

      if (!publisher) {
        return NextResponse.json({ message: "Publisher not found" }, { status: 404 })
      }

      // Get metrics for the specified period
      const metrics = await prisma.publisherMetrics.findMany({
        where: {
          publisherId,
          date: { gte: startDate },
        },
        orderBy: { date: 'desc' },
      })

      // Get recent traffic insights for real-time data
      const recentInsights = await prisma.trafficInsights.findMany({
        where: {
          publisherId,
          timestamp: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // Last 24 hours
        },
        orderBy: { timestamp: 'desc' },
        take: 100,
      })

      return NextResponse.json({
        publisher: {
          id: publisher.id,
          name: publisher.user.name,
          email: publisher.user.email,
          websiteName: publisher.websiteName,
          websiteUrl: publisher.websiteUrl,
          category: publisher.category.name,
          region: publisher.region,
          isVerified: publisher.isVerified,
          domain: publisher.domainVerification?.domain,
        },
        metrics,
        recentInsights: recentInsights.map(insight => ({
          id: insight.id,
          pageUrl: insight.pageUrl,
          referrerDomain: insight.referrerDomain,
          countryCode: insight.countryCode,
          deviceType: insight.deviceType,
          browserFamily: insight.browserFamily,
          viewDuration: insight.viewDuration,
          scrollDepth: insight.scrollDepth,
          isBot: insight.isBot,
          timestamp: insight.timestamp,
        })),
      })
    } else {
      // Get all publishers overview
      const publishers = await prisma.publisherProfile.findMany({
        include: {
          user: { select: { name: true, email: true } },
          domainVerification: true,
          category: { select: { name: true } },
          publisherMetrics: {
            where: { date: { gte: startDate } },
            orderBy: { date: 'desc' },
            take: 1,
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      const publishersWithMetrics = publishers.map(publisher => {
        const latestMetrics = publisher.publisherMetrics[0]
        return {
          id: publisher.id,
          name: publisher.user.name,
          email: publisher.user.email,
          websiteName: publisher.websiteName,
          websiteUrl: publisher.websiteUrl,
          category: publisher.category.name,
          region: publisher.region,
          isVerified: publisher.isVerified,
          domain: publisher.domainVerification?.domain,
          monthlyTraffic: publisher.monthlyTraffic,
          balance: publisher.balance,
          createdAt: publisher.createdAt,
          metrics: latestMetrics ? {
            totalViews: latestMetrics.totalViews,
            uniqueSessions: latestMetrics.uniqueSessions,
            qualityScore: latestMetrics.qualityScore,
            botTraffic: latestMetrics.botTraffic,
            avgDuration: latestMetrics.avgDuration,
            bounceRate: latestMetrics.bounceRate,
          } : null,
        }
      })

      return NextResponse.json({
        publishers: publishersWithMetrics,
        summary: {
          totalPublishers: publishers.length,
          verifiedPublishers: publishers.filter(p => p.isVerified).length,
          totalViews: publishersWithMetrics.reduce((sum, p) => sum + (p.metrics?.totalViews || 0), 0),
          avgQualityScore: publishersWithMetrics
            .filter(p => p.metrics?.qualityScore)
            .reduce((sum, p, _, arr) => sum + (p.metrics?.qualityScore || 0) / arr.length, 0),
        },
      })
    }
  } catch (error) {
    console.error("Admin analytics error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}