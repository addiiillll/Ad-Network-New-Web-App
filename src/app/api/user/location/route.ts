import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const locationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { latitude, longitude } = locationSchema.parse(body)

    // Update user location
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        latitude,
        longitude,
        location: {
          type: "Point",
          coordinates: [longitude, latitude]
        },
        updatedAt: new Date(),
      },
    })

    return NextResponse.json(
      { message: "Location updated successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Location update error:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Invalid location data" },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}