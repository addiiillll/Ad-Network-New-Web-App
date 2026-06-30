"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { type LucideIcon } from "lucide-react"
import { motion } from "framer-motion"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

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
  const pathname = usePathname()

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-text">
        Platform
      </SidebarGroupLabel>
      <SidebarMenu className="gap-1">
        {items.map((item) => {
          const isRoot = item.url.replace(/\/+$/, "").split("/").filter(Boolean).length <= 2
          const active =
            pathname === item.url || (!isRoot && pathname.startsWith(item.url + "/"))

          return (
            <SidebarMenuItem key={item.title}>
              {active ? (
                <motion.span
                  layoutId="nav-active"
                  className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-brand"
                  transition={{ type: "spring", stiffness: 350, damping: 32 }}
                  aria-hidden="true"
                />
              ) : null}
              <SidebarMenuButton
                asChild
                tooltip={item.title}
                className={cn(
                  "h-10 rounded-lg px-3 font-medium transition-colors duration-200",
                  active
                    ? "bg-brand/10 text-brand hover:bg-brand/10 hover:text-brand"
                    : "text-secondary-text hover:bg-surface-secondary hover:text-primary-text"
                )}
              >
                <Link
                  href={item.url}
                  aria-current={active ? "page" : undefined}
                  className="hover:no-underline"
                >
                  {item.icon ? (
                    <item.icon className={cn("size-[18px]", active ? "text-brand" : "text-muted-text")} />
                  ) : null}
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
