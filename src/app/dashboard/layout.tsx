"use client"

import { AppSidebar } from "@/components/dashboardLayout/app-sidebar"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="relative flex flex-col bg-background min-h-screen min-w-0 overflow-x-clip">
        <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between gap-2 px-4 md:px-6 border-b border-border bg-background">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="-ml-1 size-9 rounded-lg" />
          </div>
          <ThemeToggle />
        </header>

        <main className="relative flex-1 w-full max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}