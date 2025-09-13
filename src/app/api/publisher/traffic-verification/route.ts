import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { TrafficVerificationService } from "@/lib/traffic-verification"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== "PUBLISHER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const publisher = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id }
    })

    if (!publisher) {
      return NextResponse.json({ message: "Publisher not found" }, { status: 404 })
    }

    // Check if verification is needed
    const needsVerification = await TrafficVerificationService.needsVerification(publisher.id)
    
    // Get actual traffic for display
    const actualMonthlyViews = await TrafficVerificationService.getActualMonthlyTraffic(publisher.id)
    const actualTier = TrafficVerificationService.calculateTrafficTier(actualMonthlyViews)

    return NextResponse.json({
      claimedTrafficTier: publisher.claimedTrafficTier,
      actualTrafficTier: publisher.actualTrafficTier,
      isTrafficVerified: publisher.isTrafficVerified,
      trafficDiscrepancy: publisher.trafficDiscrepancy,
      trafficVerifiedAt: publisher.trafficVerifiedAt,
      trafficLastCalculated: publisher.trafficLastCalculated,
      needsVerification,
      actualMonthlyViews,
      claimedMonthlyViews: publisher.monthlyTraffic,
      currentActualTier: actualTier
    })
  } catch (error) {
    console.error("Traffic verification status error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== "PUBLISHER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const publisher = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id }
    })

    if (!publisher) {
      return NextResponse.json({ message: "Publisher not found" }, { status: 404 })
    }

    // Perform traffic verification
    const verification = await TrafficVerificationService.verifyPublisherTraffic(publisher.id)

    if (!verification.success) {
      return NextResponse.json({
        message: "Verification not available yet. Please wait at least 30 days after registration.",
        verification
      }, { status: 400 })
    }

    return NextResponse.json({
      message: verification.isVerified 
        ? "Traffic verified successfully!" 
        : "Traffic verification failed. Significant discrepancy detected.",
      verification
    })
  } catch (error) {
    console.error("Traffic verification error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}