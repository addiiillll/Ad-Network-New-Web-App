"use client"

import * as React from "react"
import Link from "next/link"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function TeamSwitcher({
  teams,
}: {
  teams: {
    name: string
    logo: React.ElementType
    plan: string
  }[]
}) {
  const team = teams[0]

  if (!team) {
    return null
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          size="lg"
          className="h-14 rounded-xl transition-colors hover:bg-surface-secondary"
        >
          <Link href="/dashboard" className="hover:no-underline">
            <span className="flex aspect-square size-9 items-center justify-center rounded-[11px] bg-brand text-[#08140C]">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
                <circle cx="5" cy="6" r="2" fill="currentColor" />
                <circle cx="5" cy="18" r="2" fill="currentColor" />
                <circle cx="19" cy="12" r="2.4" fill="currentColor" />
                <path
                  d="M7 6.6c5 1.2 5 4.2 9.4 5.1M7 17.4c5-1.2 5-4.2 9.4-5.1"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div className="ml-1 grid flex-1 text-left leading-tight">
              <span className="font-display text-base font-semibold tracking-tight text-primary-text">
                AdNet
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-text">
                {team.plan}
              </span>
            </div>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
