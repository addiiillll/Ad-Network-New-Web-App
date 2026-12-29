"use client"

import * as React from "react"
import Link from "next/link"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { LogoMark } from "@/components/logo"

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
            {/* Wrapped: the menu button shrinks any icon that is its direct child. */}
            <span className="grid shrink-0 place-items-center">
              <LogoMark />
            </span>
            <div className="ml-1 grid flex-1 text-left leading-tight">
              <span className="font-display text-base font-semibold tracking-tight text-primary-text">
                AdNet
              </span>
              <span className="text-xs text-muted-text">
                {team.plan}
              </span>
            </div>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
