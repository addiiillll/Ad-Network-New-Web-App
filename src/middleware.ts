import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAuth = !!token
    const isAuthPage = req.nextUrl.pathname.startsWith("/auth")
    const isOnboardingPage = req.nextUrl.pathname.startsWith("/onboarding")
    const isDashboardPage = req.nextUrl.pathname.startsWith("/dashboard")
    const isApiRoute = req.nextUrl.pathname.startsWith("/api")

    // Allow API routes to handle their own auth
    if (isApiRoute) {
      return NextResponse.next()
    }

    // Redirect authenticated users away from auth pages
    if (isAuthPage && isAuth) {
      if (!token.isOnboarded) {
        // Redirect to appropriate onboarding based on role
        if (token.role === "PUBLISHER") {
          return NextResponse.redirect(new URL("/onboarding/publisher", req.url))
        } else if (token.role === "ADVERTISER") {
          return NextResponse.redirect(new URL("/onboarding/advertiser", req.url))
        }
      }
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }

    // Redirect unauthenticated users to sign in
    if (!isAuth && (isDashboardPage || isOnboardingPage)) {
      return NextResponse.redirect(new URL("/auth/signin", req.url))
    }

    // Handle onboarding flow
    if (isAuth && !token.isOnboarded) {
      if (!isOnboardingPage) {
        // Redirect to appropriate onboarding based on role
        if (token.role === "PUBLISHER") {
          return NextResponse.redirect(new URL("/onboarding/publisher", req.url))
        } else if (token.role === "ADVERTISER") {
          return NextResponse.redirect(new URL("/onboarding/advertiser", req.url))
        }
      }
    }

    // Redirect onboarded users away from onboarding pages
    if (isAuth && token.isOnboarded && isOnboardingPage) {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: () => true, // Let the middleware function handle the logic
    },
  }
)

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/auth/:path*",
    "/api/protected/:path*",
  ],
}
