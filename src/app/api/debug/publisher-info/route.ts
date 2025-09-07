import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    // Get all publishers with their ad spaces
    const publishers = await prisma.publisherProfile.findMany({
      include: {
        adSpaces: true,
        user: {
          select: {
            email: true,
            name: true
          }
        }
      }
    })

    // Get all campaigns
    const campaigns = await prisma.campaign.findMany({
      include: {
        ads: true,
        advertiserProfile: {
          include: {
            user: {
              select: {
                email: true,
                name: true
              }
            }
          }
        }
      }
    })

    const response = NextResponse.json({
      success: true,
      data: {
        totalPublishers: publishers.length,
        totalCampaigns: campaigns.length,
        publishers: publishers.map(pub => ({
          id: pub.id,
          websiteName: pub.websiteName,
          websiteUrl: pub.websiteUrl,
          apiKey: pub.apiKey,
          email: pub.user.email,
          isActive: pub.isActive,
          adSpaces: pub.adSpaces.map(space => ({
            id: space.id,
            name: space.name,
            format: space.format,
            width: space.width,
            height: space.height,
            isActive: space.isActive,
            position: space.position
          }))
        })),
        campaigns: campaigns.map(campaign => ({
          id: campaign.id,
          name: campaign.name,
          status: campaign.status,
          budget: campaign.budget,
          targetCategory: campaign.targetCategory,
          targetRegion: campaign.targetRegion,
          advertiser: campaign.advertiserProfile.user.email,
          ads: campaign.ads.length
        }))
      }
    })
    
    response.headers.set('Access-Control-Allow-Origin', '*')
    return response
  } catch (error) {
    console.error("Debug API error:", error)
    const response = NextResponse.json({
      success: false,
      error: "Failed to fetch debug info"
    }, { status: 500 })
    
    response.headers.set('Access-Control-Allow-Origin', '*')
    return response
  }
}

export async function POST(request: NextRequest) {
  try {
    const { apiKey, adSpaceId } = await request.json()

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: "API key is required"
      }, { status: 400 })
    }

    // Find publisher by API key
    const publisher = await prisma.publisherProfile.findUnique({
      where: { apiKey },
      include: {
        adSpaces: true,
        user: {
          select: {
            email: true,
            name: true
          }
        }
      }
    })

    if (!publisher) {
      return NextResponse.json({
        success: false,
        error: "Invalid API key"
      }, { status: 404 })
    }

    let adSpace = null
    if (adSpaceId) {
      adSpace = publisher.adSpaces.find(space => space.id === adSpaceId)
      if (!adSpace) {
        return NextResponse.json({
          success: false,
          error: "Ad space not found for this publisher"
        }, { status: 404 })
      }
    }

    const response = NextResponse.json({
      success: true,
      publisher: {
        websiteName: publisher.websiteName,
        websiteUrl: publisher.websiteUrl,
        email: publisher.user.email,
        isActive: publisher.isActive
      },
      adSpace: adSpace ? {
        id: adSpace.id,
        name: adSpace.name,
        format: adSpace.format,
        dimensions: `${adSpace.width}x${adSpace.height}`,
        isActive: adSpace.isActive,
        position: adSpace.position
      } : null,
      availableAdSpaces: publisher.adSpaces.map(space => ({
        id: space.id,
        name: space.name,
        format: space.format,
        dimensions: `${space.width}x${space.height}`,
        isActive: space.isActive
      }))
    })
    
    response.headers.set('Access-Control-Allow-Origin', '*')
    return response
  } catch (error) {
    console.error("Debug API error:", error)
    const response = NextResponse.json({
      success: false,
      error: "Failed to validate API key"
    }, { status: 500 })
    
    response.headers.set('Access-Control-Allow-Origin', '*')
    return response
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}