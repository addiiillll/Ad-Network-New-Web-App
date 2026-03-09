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
        {/* Subtle background texture to fill white space without clutter */}
        <div className="absolute inset-0 dot-background opacity-[0.1] dark:opacity-[0.15] pointer-events-none" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand/5 blur-[120px] rounded-full -mr-64 -mt-64 pointer-events-none opacity-50" />

        <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between gap-2 px-4 md:px-6 border-b border-border/40 backdrop-blur-xl bg-background/80">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1 h-9 w-9 rounded-xl hover:bg-brand/5 transition-colors" />
            <Separator orientation="vertical" className="mr-2 h-4" />
          </div>
          <div className="flex items-center gap-4">
            {/* Action items could go here */}
          </div>
        </header>

        <main className="relative flex-1 w-full max-w-[1700px] mx-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}