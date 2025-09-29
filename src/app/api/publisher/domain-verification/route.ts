import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateInsightsToken, generateStealthScriptPath, createVerificationMeta, createStealthScript } from "@/lib/stealth-analytics"
import { z } from "zod"

const verificationRequestSchema = z.object({
  domain: z.string().min(1, "Domain is required"),
})

// POST /api/publisher/domain-verification - Start domain verification
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "PUBLISHER") {
      return NextResponse.json(
        { message: "Only publishers can verify domains" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { domain } = verificationRequestSchema.parse(body)

    // Get publisher profile
    const publisherProfile = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!publisherProfile) {
      return NextResponse.json(
        { message: "Publisher profile not found" },
        { status: 404 }
      )
    }

    // Clean domain (handle both URLs and domain names)
    let cleanDomain = domain
    try {
      if (domain.startsWith('http://') || domain.startsWith('https://')) {
        const domainUrl = new URL(domain)
        cleanDomain = domainUrl.hostname
      } else {
        // Remove www. prefix if present
        cleanDomain = domain.replace(/^www\./, '')
      }
    } catch (error) {
      // If URL parsing fails, use domain as-is (cleaned)
      cleanDomain = domain.replace(/^www\./, '')
    }

    // Generate stealth tokens
    const verificationToken = generateInsightsToken()
    const insightsToken = generateInsightsToken()
    const scriptPath = generateStealthScriptPath()

    // Check if domain verification already exists for same domain
    const existingVerification = await prisma.domainVerification.findUnique({
      where: { publisherId: publisherProfile.id },
    })

    let domainVerification
    let finalVerificationToken = verificationToken
    let finalInsightsToken = insightsToken
    let finalScriptPath = scriptPath
    
    if (existingVerification && existingVerification.domain === cleanDomain) {
      // Keep existing tokens for same domain
      domainVerification = existingVerification
      finalVerificationToken = existingVerification.verificationToken
      finalInsightsToken = existingVerification.insightsToken || insightsToken
      finalScriptPath = existingVerification.scriptPath || scriptPath
    } else {
      // Create new or update with new domain
      domainVerification = await prisma.domainVerification.upsert({
        where: { publisherId: publisherProfile.id },
        update: {
          domain: cleanDomain,
          verificationToken,
          insightsToken,
          scriptPath,
          isVerified: false,
          verifiedAt: null,
          lastChecked: null,
        },
        create: {
          publisherId: publisherProfile.id,
          domain: cleanDomain,
          verificationToken,
          insightsToken,
          scriptPath,
          method: "META_TAG",
        },
      })
    }

    // Generate installation code with consistent tokens
    const metaTag = createVerificationMeta(finalVerificationToken)
    const scriptTag = createStealthScript(finalInsightsToken, finalScriptPath, process.env.NEXTAUTH_URL || 'http://localhost:3000')

    return NextResponse.json({
      success: true,
      domain: cleanDomain,
      verificationToken: finalVerificationToken,
      insightsToken: finalInsightsToken,
      scriptPath: finalScriptPath,
      metaTag,
      scriptTag,
      instructions: [
        "Add the meta tag to your website's <head> section",
        "Add the script tag before the closing </body> tag",
        "Click 'Verify Domain' to complete the process"
      ]
    })
  } catch (error) {
    console.error("Domain verification setup error:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Invalid request data", errors: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT /api/publisher/domain-verification - Verify domain ownership
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "PUBLISHER") {
      return NextResponse.json(
        { message: "Only publishers can verify domains" },
        { status: 403 }
      )
    }

    // Get publisher profile
    const publisherProfile = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id },
      include: { domainVerification: true },
    })

    if (!publisherProfile) {
      return NextResponse.json(
        { message: "Publisher profile not found" },
        { status: 404 }
      )
    }

    if (!publisherProfile.domainVerification) {
      return NextResponse.json(
        { message: "No domain verification setup found. Please start verification first." },
        { status: 400 }
      )
    }

    const { domain, verificationToken } = publisherProfile.domainVerification

    try {
      // Fetch the website's homepage
      const response = await fetch(`https://${domain}`, {
        headers: {
          'User-Agent': 'AdNetwork-Verifier/1.0',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const html = await response.text()

      // Check if verification meta tag exists
      const metaTagRegex = new RegExp(
        `<meta\\s+name=["']site-verification["']\\s+content=["']${verificationToken}["'][^>]*>`,
        'i'
      )

      const isVerified = metaTagRegex.test(html)

      // Update verification status
      await prisma.domainVerification.update({
        where: { publisherId: publisherProfile.id },
        data: {
          isVerified,
          verifiedAt: isVerified ? new Date() : null,
          lastChecked: new Date(),
        },
      })

      // Update publisher profile verification status
      if (isVerified) {
        await prisma.publisherProfile.update({
          where: { id: publisherProfile.id },
          data: { isVerified: true },
        })
      }

      return NextResponse.json({
        success: true,
        isVerified,
        message: isVerified 
          ? "Domain verified successfully! You can now create ad spaces."
          : "Verification failed. Please ensure the meta tag is correctly placed in your website's <head> section.",
        domain,
      })
    } catch (fetchError) {
      console.error("Domain fetch error:", fetchError)
      
      // Update last checked time even if verification failed
      await prisma.domainVerification.update({
        where: { publisherId: publisherProfile.id },
        data: { lastChecked: new Date() },
      })

      return NextResponse.json({
        success: false,
        isVerified: false,
        message: "Could not access your website. Please ensure your domain is accessible and try again.",
        error: fetchError instanceof Error ? fetchError.message : "Unknown error"
      }, { status: 400 })
    }
  } catch (error) {
    console.error("Domain verification error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/publisher/domain-verification - Get verification status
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

    // Get publisher profile with domain verification
    const publisherProfile = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id },
      include: { domainVerification: true },
    })

    if (!publisherProfile) {
      return NextResponse.json(
        { message: "Publisher profile not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      isVerified: publisherProfile.isVerified,
      websiteUrl: publisherProfile.websiteUrl,
      domainVerification: publisherProfile.domainVerification ? {
        domain: publisherProfile.domainVerification.domain,
        isVerified: publisherProfile.domainVerification.isVerified,
        verifiedAt: publisherProfile.domainVerification.verifiedAt,
        lastChecked: publisherProfile.domainVerification.lastChecked,
        verificationToken: publisherProfile.domainVerification.verificationToken,
        insightsToken: publisherProfile.domainVerification.insightsToken,
        scriptPath: publisherProfile.domainVerification.scriptPath,
      } : null,
    })
  } catch (error) {
    console.error("Get verification status error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}