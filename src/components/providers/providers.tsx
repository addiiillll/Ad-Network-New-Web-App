"use client"

import { ThemeProvider } from "next-themes"
import { ReduxProvider } from "./redux-provider"
import { AuthSessionProvider } from "./session-provider"
import { Toaster } from "@/components/ui/sonner"
import { Header } from "../header"
import { usePathname } from "next/navigation"

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isDashboardRoute = pathname?.startsWith('/dashboard')

  return (
    <ReduxProvider>
      <AuthSessionProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {!isDashboardRoute && <Header />}
          {children}
          <Toaster />
        </ThemeProvider>
      </AuthSessionProvider>
    </ReduxProvider>
  )
}
