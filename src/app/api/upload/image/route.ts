import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { uploadAdImage } from "@/lib/image-upload"
import { AdSizeType } from "@prisma/client"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      )
    }

    if (session.user.role !== "ADVERTISER") {
      return NextResponse.json(
        { message: "Only advertisers can upload ad images" },
        { status: 403 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('image') as File
    const sizeType = formData.get('sizeType') as AdSizeType
    
    if (!file) {
      return NextResponse.json(
        { message: "No image file provided" },
        { status: 400 }
      )
    }

    if (!sizeType) {
      return NextResponse.json(
        { message: "Ad size type is required" },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Upload with validation
    const result = await uploadAdImage(buffer, sizeType, `ads/${session.user.id}`)

    if (!result.success) {
      return NextResponse.json(
        { message: result.error },
        { status: 400 }
      )
    }

    return NextResponse.json({
      message: "Image uploaded successfully",
      url: result.url,
      publicId: result.publicId,
      metadata: result.metadata
    })
  } catch (error) {
    console.error("Image upload error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}