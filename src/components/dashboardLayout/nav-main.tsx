"use client"

import Link from "next/link"
import { type LucideIcon } from "lucide-react"

import { motion } from "framer-motion"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
  }[]
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Platform</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton
              asChild
              tooltip={item.title}
              isActive={item.isActive}
              className={`
                group h-10 rounded-xl px-3 transition-all duration-200
                hover:bg-brand/5 active:bg-brand/10
                ${item.isActive ? "bg-brand/10 text-brand font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground"}
              `}
            >
              <Link href={item.url} className="flex items-center gap-3">
                {item.icon && (
                  <item.icon className={`size-4.5 transition-transform duration-200 group-hover:scale-110 ${item.isActive ? "text-brand" : "text-muted-foreground/70 group-hover:text-foreground"}`} />
                )}
                <span>{item.title}</span>
                {item.isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute left-1 h-5 w-1 rounded-full bg-brand"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
