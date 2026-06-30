"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronsUpDown, LogOut, Settings } from "lucide-react"
import { signOut } from "next-auth/react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function NavUser({
  user,
}: {
  user: {
    name: string
    email: string
    avatar: string
  }
}) {
  const { isMobile } = useSidebar()
  const pathname = usePathname()

  const base = pathname.startsWith("/dashboard/admin")
    ? "/dashboard/admin"
    : pathname.startsWith("/dashboard/advertiser")
      ? "/dashboard/advertiser"
      : "/dashboard/publisher"

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2)

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      await signOut({ callbackUrl: "/" })
    } catch (error) {
      console.error("Logout error:", error)
      await signOut({ callbackUrl: "/" })
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="h-14 rounded-xl transition-colors hover:bg-surface-secondary data-[state=open]:bg-surface-secondary"
            >
              <Avatar className="size-9 rounded-[11px] border border-border">
                <AvatarFallback className="rounded-[11px] bg-brand/10 text-xs font-semibold text-brand">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="ml-1 grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-medium text-primary-text">{user.name}</span>
                <span className="truncate text-xs text-muted-text">{user.email}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 text-muted-text" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-60 rounded-xl"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={6}
          >
            <div className="flex items-center gap-3 px-2 py-2.5">
              <Avatar className="size-9 rounded-[11px]">
                <AvatarFallback className="rounded-[11px] bg-brand/10 text-xs font-semibold text-brand">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 leading-tight">
                <span className="truncate text-sm font-medium text-primary-text">{user.name}</span>
                <span className="truncate text-xs text-muted-text">{user.email}</span>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`${base}/settings`} className="cursor-pointer hover:no-underline">
                <Settings className="size-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="cursor-pointer text-danger focus:text-danger"
            >
              <LogOut className="size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
