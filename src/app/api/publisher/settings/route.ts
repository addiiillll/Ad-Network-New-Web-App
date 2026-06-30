import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

async function getPublisher(userId: string) {
  return prisma.publisherProfile.findUnique({ where: { userId } })
}

// GET /api/publisher/settings - load the publisher's profile + preferences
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

    const profile = await getPublisher(session.user.id)
    if (!profile) {
      return NextResponse.json({ message: "Publisher profile not found" }, { status: 404 })
    }

    return NextResponse.json({
      settings: {
        name: session.user.name || "",
        email: session.user.email || "",
        websiteName: profile.websiteName,
        websiteUrl: profile.websiteUrl,
        description: profile.description || "",
        categoryId: profile.categoryId,
        region: profile.region,
        payoutMethod: profile.payoutMethod,
        paypalEmail: profile.paypalEmail || "",
        bankAccount: profile.bankAccount || "",
        minimumPayout: profile.minimumPayout,
        emailNotifications: profile.emailNotifications,
        performanceAlerts: profile.performanceAlerts,
        payoutNotifications: profile.payoutNotifications,
      },
    })
  } catch (error) {
    console.error("Publisher settings fetch error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

// PUT /api/publisher/settings - persist profile + payout/notification preferences
export async function PUT(request: NextRequest) {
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

    const profile = await getPublisher(session.user.id)
    if (!profile) {
      return NextResponse.json({ message: "Publisher profile not found" }, { status: 404 })
    }

    const body = await request.json()

    // Validate category if provided.
    if (body.categoryId) {
      const category = await prisma.category.findUnique({ where: { id: body.categoryId } })
      if (!category) {
        return NextResponse.json({ message: "Invalid category" }, { status: 400 })
      }
    }

    const updates: Record<string, unknown> = {}
    if (typeof body.websiteName === "string") updates.websiteName = body.websiteName.trim()
    if (typeof body.websiteUrl === "string") updates.websiteUrl = body.websiteUrl.trim()
    if (typeof body.description === "string") updates.description = body.description.trim()
    if (typeof body.categoryId === "string") updates.categoryId = body.categoryId
    if (typeof body.region === "string") updates.region = body.region
    if (typeof body.payoutMethod === "string") updates.payoutMethod = body.payoutMethod
    if (typeof body.paypalEmail === "string") updates.paypalEmail = body.paypalEmail.trim()
    if (typeof body.bankAccount === "string") updates.bankAccount = body.bankAccount.trim()
    if (typeof body.minimumPayout === "number") updates.minimumPayout = body.minimumPayout
    if (typeof body.emailNotifications === "boolean") updates.emailNotifications = body.emailNotifications
    if (typeof body.performanceAlerts === "boolean") updates.performanceAlerts = body.performanceAlerts
    if (typeof body.payoutNotifications === "boolean") updates.payoutNotifications = body.payoutNotifications

    await prisma.publisherProfile.update({
      where: { id: profile.id },
      data: updates,
    })

    // Display name lives on the User record.
    if (typeof body.name === "string" && body.name.trim()) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { name: body.name.trim() },
      })
    }

    return NextResponse.json({ message: "Settings saved" })
  } catch (error) {
    console.error("Publisher settings update error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
