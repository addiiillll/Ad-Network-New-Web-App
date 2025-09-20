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

    const { searchParams } = new URL(request.url)
    const from = searchParams.get('from')
    const to = searchParams.get('to')

    // Get publisher profile with ad spaces and placements
    const publisherProfile = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        adSpaces: {
          include: {
            adPlacements: {
              where: from && to ? {
                createdAt: {
                  gte: new Date(from),
                  lte: new Date(to)
                }
              } : undefined
            }
          }
        }
      }
    })

    if (!publisherProfile) {
      return NextResponse.json(
        { message: "Publisher profile not found" },
        { status: 404 }
      )
    }

    // Aggregate data from ad placements
    const allPlacements = publisherProfile.adSpaces.flatMap(space => space.adPlacements)
    
    // Group by date for time series data
    const dailyData = new Map()
    
    allPlacements.forEach(placement => {
      const date = placement.createdAt.toISOString().split('T')[0]
      
      if (!dailyData.has(date)) {
        dailyData.set(date, {
          date,
          impressions: 0,
          clicks: 0,
          earnings: 0
        })
      }
      
      const dayData = dailyData.get(date)
      dayData.impressions += placement.impressions
      dayData.clicks += placement.clicks
      dayData.earnings += placement.revenue
    })

    // Convert to array and calculate CTR
    const analyticsData = Array.from(dailyData.values()).map(day => ({
      ...day,
      ctr: day.impressions > 0 ? (day.clicks / day.impressions) * 100 : 0,
      earnings: parseFloat(day.earnings.toFixed(2)),
      ctr: parseFloat(((day.clicks / day.impressions) * 100 || 0).toFixed(2))
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    // Calculate totals
    const totals = {
      impressions: allPlacements.reduce((sum, p) => sum + p.impressions, 0),
      clicks: allPlacements.reduce((sum, p) => sum + p.clicks, 0),
      earnings: parseFloat(allPlacements.reduce((sum, p) => sum + p.revenue, 0).toFixed(2)),
      ctr: 0
    }
    
    totals.ctr = totals.impressions > 0 ? parseFloat(((totals.clicks / totals.impressions) * 100).toFixed(2)) : 0

    return NextResponse.json({
      data: analyticsData,
      totals,
      adSpaces: publisherProfile.adSpaces.map(space => ({
        id: space.id,
        name: space.name,
        impressions: space.adPlacements.reduce((sum, p) => sum + p.impressions, 0),
        clicks: space.adPlacements.reduce((sum, p) => sum + p.clicks, 0),
        earnings: parseFloat(space.adPlacements.reduce((sum, p) => sum + p.revenue, 0).toFixed(2))
      }))
    })
  } catch (error) {
    console.error("Publisher analytics error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}