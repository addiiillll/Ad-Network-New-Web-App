import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { headers } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const apiKey = searchParams.get("apiKey")

    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: "API key required" },
        { status: 400 }
      )
    }

    // Verify API key and get publisher info
    const publisherProfile = await prisma.publisherProfile.findUnique({
      where: { apiKey },
      select: {
        id: true,
        apiSecret: true,
        isActive: true,
        isVerified: true,
        websiteUrl: true,
      }
    })

    if (!publisherProfile) {
      return NextResponse.json(
        { success: false, error: "Invalid API key" },
        { status: 401 }
      )
    }

    if (!publisherProfile.isActive) {
      return NextResponse.json(
        { success: false, error: "Publisher account inactive" },
        { status: 403 }
      )
    }

    // Verify referrer matches publisher's website
    const headersList = await headers()
    const referrer = headersList.get("referer") || ""
    
    if (referrer && publisherProfile.websiteUrl) {
      try {
        const referrerDomain = new URL(referrer).hostname
        const publisherDomain = new URL(publisherProfile.websiteUrl).hostname
        
        if (referrerDomain !== publisherDomain) {
          console.warn(`Domain mismatch: ${referrerDomain} vs ${publisherDomain}`)
          // Allow for now but log the mismatch
        }
      } catch (error) {
        console.warn("Domain verification failed:", error)
      }
    }

    // Return secure configuration
    return NextResponse.json({
      success: true,
      config: {
        apiSecret: publisherProfile.apiSecret,
        isVerified: publisherProfile.isVerified,
        fraudDetectionEnabled: true,
        signatureRequired: true,
      }
    }, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      }
    })
  } catch (error) {
    console.error("Secure config error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}