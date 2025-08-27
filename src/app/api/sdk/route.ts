import { NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { join } from "path"

export async function GET(request: NextRequest) {
  try {
    // Read the SDK file
    const sdkPath = join(process.cwd(), "public", "sdk", "adnetwork-sdk.js")
    const sdkContent = await readFile(sdkPath, "utf-8")

    // Get query parameters for customization
    const { searchParams } = new URL(request.url)
    const apiUrl = searchParams.get("apiUrl") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    const debug = searchParams.get("debug") === "true"

    // Customize SDK with runtime configuration
    let customizedSdk = sdkContent

    // Replace default API URL if provided
    if (apiUrl) {
      customizedSdk = customizedSdk.replace(
        "const DEFAULT_API_URL = 'http://localhost:3000/api';",
        `const DEFAULT_API_URL = '${apiUrl}/api';`
      )
    }

    // Add debug mode if requested
    if (debug) {
      customizedSdk = customizedSdk.replace(
        "debug: false,",
        "debug: true,"
      )
    }

    // Add cache headers for CDN optimization
    const headers = new Headers({
      "Content-Type": "application/javascript",
      "Cache-Control": "public, max-age=3600, s-maxage=86400", // 1 hour browser, 1 day CDN
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET",
      "Access-Control-Allow-Headers": "Content-Type",
    })

    return new NextResponse(customizedSdk, { headers })
  } catch (error) {
    console.error("Failed to serve SDK:", error)
    return NextResponse.json(
      { error: "Failed to load SDK" },
      { status: 500 }
    )
  }
}

export async function HEAD(request: NextRequest) {
  // Support HEAD requests for CDN health checks
  const headers = new Headers({
    "Content-Type": "application/javascript",
    "Cache-Control": "public, max-age=3600, s-maxage=86400",
    "Access-Control-Allow-Origin": "*",
  })

  return new NextResponse(null, { headers })
}
