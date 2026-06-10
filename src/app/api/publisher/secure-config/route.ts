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
        isActive: true,
        isVerified: true,
        adminVerified: true,
        websiteUrl: true,
      }
    })

    if (!publisherProfile) {
      return NextResponse.json(
        { success: false, error: "Invalid API key" },
        { status: 401 }
      )
    }

    if (!publisherProfile.isActive || !publisherProfile.isVerified || !publisherProfile.adminVerified) {
      return NextResponse.json(
        { success: false, error: "Publisher account is not active or verified" },
        { status: 403 }
      )
    }

    // Verify referrer/origin matches publisher's website
    const headersList = await headers()
    const origin = headersList.get("origin") || ""
    const referrer = headersList.get("referer") || ""
    const sourceUrl = origin || referrer

    if (!isAllowedPublisherSource(sourceUrl, publisherProfile.websiteUrl)) {
      return NextResponse.json(
        { success: false, error: "Configuration is only available from the verified publisher domain" },
        {
          status: 403,
          headers: {
            'Access-Control-Allow-Origin': getAllowedCorsOrigin(origin, publisherProfile.websiteUrl),
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          }
        }
      )
    }

    // Return secure configuration
    return NextResponse.json({
      success: true,
      config: {
        isVerified: publisherProfile.isVerified,
        fraudDetectionEnabled: true,
        signatureRequired: false,
      }
    }, {
      headers: {
        'Access-Control-Allow-Origin': getAllowedCorsOrigin(origin, publisherProfile.websiteUrl),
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

function getAllowedCorsOrigin(requestOrigin?: string, publisherWebsiteUrl?: string): string {
  if (!requestOrigin || !publisherWebsiteUrl) return '*'
  return isAllowedPublisherSource(requestOrigin, publisherWebsiteUrl) ? requestOrigin : 'null'
}

function isAllowedPublisherSource(sourceUrl: string | undefined, publisherWebsiteUrl: string): boolean {
  if (process.env.NODE_ENV !== "production" && isLocalSource(sourceUrl)) {
    return true
  }

  if (!sourceUrl || !publisherWebsiteUrl) {
    return false
  }

  try {
    const sourceHost = normalizeHost(new URL(sourceUrl).hostname)
    const publisherHost = normalizeHost(new URL(publisherWebsiteUrl).hostname)
    return sourceHost === publisherHost
  } catch (error) {
    return false
  }
}

function normalizeHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\./, '')
}

function isLocalSource(sourceUrl?: string): boolean {
  if (!sourceUrl) return false
  try {
    const hostname = new URL(sourceUrl).hostname
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1'
  } catch (error) {
    return false
  }
}
