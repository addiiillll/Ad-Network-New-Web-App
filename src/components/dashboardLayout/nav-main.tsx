"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { type LucideIcon } from "lucide-react"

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
      <SidebarGroupLabel className="text-xs text-muted-text">
        Platform
      </SidebarGroupLabel>
      <SidebarMenu className="gap-1">
        {items.map((item) => {
          const isRoot = item.url.replace(/\/+$/, "").split("/").filter(Boolean).length <= 2
          const active =
            pathname === item.url || (!isRoot && pathname.startsWith(item.url + "/"))

          return (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                tooltip={item.title}
                className={cn(
                  "h-10 rounded-lg px-3 font-medium transition-colors duration-200",
                  active
                    ? "bg-open text-on-open hover:bg-open hover:text-on-open active:bg-open active:text-on-open"
                    : "text-secondary-text hover:bg-surface-secondary hover:text-primary-text"
                )}
              >
                <Link
                  href={item.url}
                  aria-current={active ? "page" : undefined}
                  className="hover:no-underline"
                >
                  {item.icon ? (
                    <item.icon className={cn("size-[18px]", active ? "text-on-open" : "text-muted-text")} />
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
