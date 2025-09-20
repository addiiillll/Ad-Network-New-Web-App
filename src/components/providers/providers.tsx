"use client"

import { ThemeProvider } from "next-themes"
import { ReduxProvider } from "./redux-provider"
import { AuthSessionProvider } from "./session-provider"
import { Toaster } from "@/components/ui/sonner"
import { Header } from "../header"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ReduxProvider>
      <AuthSessionProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <Header />
          <div className="container mx-auto p-2 md:p-4">
          {children}
          </div>
          <Toaster />
        </ThemeProvider>
      </AuthSessionProvider>
    </ReduxProvider>
  )
}
