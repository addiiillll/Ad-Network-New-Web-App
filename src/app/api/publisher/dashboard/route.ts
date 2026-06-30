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

    if (session.user.role !== "PUBLISHER") {
      return NextResponse.json(
        { message: "Only publishers can access this endpoint" },
        { status: 403 }
      )
    }

    // Get publisher profile
    const publisherProfile = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        category: { select: { name: true } },
        adSpaces: {
          include: {
            adPlacements: true,
          },
        },
      },
    })

    if (!publisherProfile) {
      return NextResponse.json(
        { message: "Publisher profile not found" },
        { status: 404 }
      )
    }

    // Calculate stats from ad placements
    const allPlacements = publisherProfile.adSpaces.flatMap(space => space.adPlacements)
    const adSpaceIds = publisherProfile.adSpaces.map(space => space.id)

    const totalImpressions = allPlacements.reduce((sum, placement) => sum + placement.impressions, 0)
    const totalClicks = allPlacements.reduce((sum, placement) => sum + placement.clicks, 0)
    const totalEarnings = allPlacements.reduce((sum, placement) => sum + placement.revenue, 0)

    // Real "today" metrics from timestamped tracking data
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)

    const [todayClickAgg, todayImpressionAgg] = await Promise.all([
      prisma.clickTracking.aggregate({
        where: { publisherId: publisherProfile.id, clickedAt: { gte: startOfToday } },
        _count: { _all: true },
        _sum: { publisherRevenue: true },
      }),
      adSpaceIds.length
        ? prisma.frequencyTracking.aggregate({
            where: { adSpaceId: { in: adSpaceIds }, createdAt: { gte: startOfToday } },
            _sum: { impressions: true },
          })
        : Promise.resolve({ _sum: { impressions: 0 } } as { _sum: { impressions: number | null } }),
    ])

    const todayClicks = todayClickAgg._count._all
    const todayEarnings = todayClickAgg._sum.publisherRevenue ?? 0
    const todayImpressions = todayImpressionAgg._sum.impressions ?? 0

    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0

    const stats = {
      totalEarnings: parseFloat(totalEarnings.toFixed(2)),
      todayEarnings: parseFloat(Number(todayEarnings).toFixed(2)),
      totalImpressions,
      todayImpressions,
      totalClicks,
      todayClicks,
      ctr: parseFloat(ctr.toFixed(2)),
      activeAdSpaces: publisherProfile.adSpaces.filter(space => space.isActive).length,
      pendingPayment: publisherProfile.balance,
      adminVerified: publisherProfile.adminVerified,
      adminVerifiedAt: publisherProfile.adminVerifiedAt,
      adminNotes: publisherProfile.adminNotes,
    }

    // Real recent activity from the latest tracked clicks
    const recentClicks = await prisma.clickTracking.findMany({
      where: { publisherId: publisherProfile.id },
      orderBy: { clickedAt: "desc" },
      take: 6,
      include: { adSpace: { select: { name: true } } },
    })

    const recentActivity = recentClicks.map((click) => ({
      id: click.id,
      type: click.publisherRevenue > 0 ? "earning" : "click",
      amount: click.publisherRevenue > 0 ? parseFloat(click.publisherRevenue.toFixed(2)) : undefined,
      timestamp: click.clickedAt,
      adSpaceName: click.adSpace?.name || "Ad space",
    }))

    return NextResponse.json({
      stats,
      recentActivity,
      profile: {
        websiteName: publisherProfile.websiteName,
        websiteUrl: publisherProfile.websiteUrl,
        category: publisherProfile.category.name,
        region: publisherProfile.region,
      },
    })
  } catch (error) {
    console.error("Publisher dashboard error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}
