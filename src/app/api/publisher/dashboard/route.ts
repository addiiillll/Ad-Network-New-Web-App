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
    
    const totalImpressions = allPlacements.reduce((sum, placement) => sum + placement.impressions, 0)
    const totalClicks = allPlacements.reduce((sum, placement) => sum + placement.clicks, 0)
    const totalEarnings = allPlacements.reduce((sum, placement) => sum + placement.revenue, 0)
    
    // Calculate today's stats (mock for now since we don't have date filtering)
    const todayImpressions = Math.floor(totalImpressions * 0.05) // Assume 5% of total is today
    const todayClicks = Math.floor(totalClicks * 0.05)
    const todayEarnings = totalEarnings * 0.05
    
    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0

    const stats = {
      totalEarnings: parseFloat(totalEarnings.toFixed(2)),
      todayEarnings: parseFloat(todayEarnings.toFixed(2)),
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

    // Generate recent activity (mock for now)
    const recentActivity = [
      {
        id: "1",
        type: "earning",
        amount: 0.75,
        timestamp: new Date(Date.now() - 1000 * 60 * 15),
        adSpaceName: publisherProfile.adSpaces[0]?.name || "Header Banner"
      },
      {
        id: "2",
        type: "click",
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        adSpaceName: publisherProfile.adSpaces[1]?.name || "Sidebar Ad"
      },
      {
        id: "3",
        type: "impression",
        timestamp: new Date(Date.now() - 1000 * 60 * 45),
        adSpaceName: publisherProfile.adSpaces[2]?.name || "Footer Banner"
      }
    ]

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
