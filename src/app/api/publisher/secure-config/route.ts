import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/publisher/secure-config - Get API secret for signature generation
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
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
      select: {
        apiKey: true,
        apiSecret: true,
        isVerified: true,
      },
    })

    if (!publisherProfile) {
      return NextResponse.json(
        { message: "Publisher profile not found" },
        { status: 404 }
      )
    }

    if (!publisherProfile.isVerified) {
      return NextResponse.json(
        { message: "Domain verification required" },
        { status: 403 }
      )
    }

    // Return API credentials (secret should only be used for signature generation)
    return NextResponse.json({
      apiKey: publisherProfile.apiKey,
      apiSecret: publisherProfile.apiSecret,
      note: "Keep API secret secure. Only use for signature generation."
    })
  } catch (error) {
    console.error("Secure config error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}