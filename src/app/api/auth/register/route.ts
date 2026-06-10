import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { hashPassword } from "@/lib/crypto"
import { UserRole } from "@prisma/client"
import { z } from "zod"
import { getClientIP, isSuspiciousIP } from "@/lib/rate-limiter"

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["PUBLISHER", "ADVERTISER"]),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
})



export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const validatedData = registerSchema.parse(body)
    const { name, email, password, role, latitude, longitude } = validatedData

    console.log('Registration API received:', { name, email, role, latitude, longitude })

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user with geo fields if available
    const userData = {
      name,
      email,
      password: hashedPassword,
      role: role as UserRole,
      isOnboarded: false,
      latitude,
      longitude,
      location: typeof latitude === "number" && typeof longitude === "number"
        ? { type: "Point", coordinates: [longitude, latitude] }
        : undefined,
    }

    console.log('Creating user with data:', userData)

    const user = await prisma.user.create({
      data: userData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isOnboarded: true,
        createdAt: true,
      },
    })

    return NextResponse.json(
      {
        message: "User created successfully",
        user,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Registration error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: error.issues[0].message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}
