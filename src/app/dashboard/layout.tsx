"use client"

import { AppSidebar } from "@/components/dashboardLayout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="relative flex flex-col bg-background min-h-screen overflow-x-hidden">
        <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between gap-2 px-4 md:px-6 border-b border-border bg-background/80 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="-ml-1 size-9 rounded-lg" />
            <Separator orientation="vertical" className="h-4" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-text">
              AdNet Exchange
            </span>
          </div>
          <div className="flex items-center gap-4">
            {/* Action items could go here */}
          </div>
        </header>

        <main className="relative flex-1 w-full max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}