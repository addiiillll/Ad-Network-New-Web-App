import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateInsightsToken, generateStealthScriptPath, createVerificationMeta, createStealthScript } from "@/lib/stealth-analytics"
import { z } from "zod"

const verificationSchema = z.object({
  domain: z.string().min(1, "Domain is required"),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "PUBLISHER") {
      return NextResponse.json({ message: "Only publishers can verify domains" }, { status: 403 })
    }

    const body = await request.json()
    const { domain } = verificationSchema.parse(body)

    // Get publisher profile
    const publisher = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!publisher) {
      return NextResponse.json({ message: "Publisher profile not found" }, { status: 404 })
    }

    // Generate stealth tokens
    const verificationToken = generateInsightsToken()
    const insightsToken = generateInsightsToken()
    const scriptPath = generateStealthScriptPath()

    // Create or update domain verification
    const verification = await prisma.domainVerification.upsert({
      where: { publisherId: publisher.id },
      update: {
        domain,
        verificationToken,
        insightsToken,
        scriptPath,
        isVerified: false,
        lastChecked: new Date(),
      },
      create: {
        publisherId: publisher.id,
        domain,
        verificationToken,
        insightsToken,
        scriptPath,
      },
    })

    // Generate installation code
    const metaTag = createVerificationMeta(verificationToken)
    const scriptTag = createStealthScript(insightsToken, scriptPath, process.env.NEXTAUTH_URL || 'http://localhost:3000')

    return NextResponse.json({
      message: "Domain verification initiated",
      verification: {
        domain,
        metaTag,
        scriptTag,
        instructions: [
          "Add the meta tag to your website's <head> section",
          "Add the script tag before the closing </body> tag",
          "Click 'Verify Domain' to complete the process"
        ]
      },
    })
  } catch (error) {
    console.error("Domain verification error:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: error.errors[0].message }, { status: 400 })
    }

    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "PUBLISHER") {
      return NextResponse.json({ message: "Only publishers can access this" }, { status: 403 })
    }

    const publisher = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id },
      include: { domainVerification: true },
    })

    if (!publisher) {
      return NextResponse.json({ message: "Publisher profile not found" }, { status: 404 })
    }

    return NextResponse.json({
      verification: publisher.domainVerification,
    })
  } catch (error) {
    console.error("Get verification error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}