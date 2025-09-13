import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== "PUBLISHER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { domain } = await request.json()

    const publisher = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id },
      include: { domainVerification: true },
    })

    if (!publisher?.domainVerification) {
      return NextResponse.json({ message: "No verification found" }, { status: 404 })
    }

    const verification = publisher.domainVerification

    try {
      console.log(`Checking domain: ${domain}`)
      console.log(`Looking for token: ${verification.verificationToken}`)
      
      // Check if meta tag exists on the domain
      const response = await fetch(domain.startsWith('http') ? domain : `https://${domain}`, {
        headers: { 'User-Agent': 'AdNetwork-Verifier/1.0' },
        signal: AbortSignal.timeout(10000), // 10 second timeout
      })

      const html = await response.text()
      console.log(`HTML length: ${html.length}`)
      console.log(`HTML contains meta tag: ${html.includes('name="site-verification"')}`)
      
      const metaTagExists = html.includes(`name="site-verification" content="${verification.verificationToken}"`)
      console.log(`Meta tag exists: ${metaTagExists}`)

      if (metaTagExists) {
        // Update verification status
        await prisma.domainVerification.update({
          where: { id: verification.id },
          data: {
            isVerified: true,
            verifiedAt: new Date(),
            lastChecked: new Date(),
          },
        })

        // Update publisher verification status
        await prisma.publisherProfile.update({
          where: { id: publisher.id },
          data: { isVerified: true },
        })

        return NextResponse.json({
          verified: true,
          message: "Domain verified successfully",
        })
      } else {
        await prisma.domainVerification.update({
          where: { id: verification.id },
          data: { lastChecked: new Date() },
        })

        return NextResponse.json({
          verified: false,
          message: "Meta tag not found. Please ensure the verification tag is added to your website's <head> section.",
          debug: {
            domain,
            expectedToken: verification.verificationToken,
            htmlLength: html.length,
            hasMetaTag: html.includes('name="site-verification"')
          }
        })
      }
    } catch (fetchError) {
      console.error(`Fetch error for ${domain}:`, fetchError)
      return NextResponse.json({
        verified: false,
        message: "Could not access your website. Please ensure it's accessible and try again.",
        error: fetchError instanceof Error ? fetchError.message : 'Unknown error',
        debug: { domain, fullUrl: domain.startsWith('http') ? domain : `https://${domain}` }
      })
    }
  } catch (error) {
    console.error("Domain check error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}