"use client"

import { ThemeProvider } from "next-themes"
import { ReduxProvider } from "./redux-provider"
import { AuthSessionProvider } from "./session-provider"
import { Toaster } from "@/components/ui/sonner"
import { Header } from "../header"
import { usePathname } from "next/navigation"
import { SmoothScrollProvider } from "./smooth-scroll-provider"

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isDashboardRoute = pathname?.startsWith('/dashboard')
  const isAuthRoute = pathname?.startsWith('/auth')
  const isOnboardingRoute = pathname?.startsWith('/onboarding')
  const isPublicRoute = !isDashboardRoute && !isAuthRoute && !isOnboardingRoute

  return (
    <ReduxProvider>
      <AuthSessionProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <SmoothScrollProvider enabled={isPublicRoute}>
            {isPublicRoute && <Header />}
            {children}
            <Toaster />
          </SmoothScrollProvider>
        </ThemeProvider>
      </AuthSessionProvider>
    </ReduxProvider>
  )
}
