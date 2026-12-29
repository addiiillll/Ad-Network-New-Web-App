"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import {
  BarChart3,
  IndianRupee,
  Globe,
  Key,
  Settings,
  Target,
  TrendingUp,
  Image as ImageIcon,
  PanelsTopLeft,
  Users,
  Zap,
  Shield,
  UserCheck,
  CheckCircle,
  Building2,
} from "lucide-react"

import { NavMain } from "@/components/dashboardLayout/nav-main"
import { NavUser } from "@/components/dashboardLayout/nav-user"
import { TeamSwitcher } from "@/components/dashboardLayout/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

const publisherData = {
  teams: [
    {
      name: "Ad Network",
      logo: Globe,
      plan: "Publisher",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard/publisher",
      icon: BarChart3,
      isActive: true,
    },
    {
      title: "Ad Spaces",
      url: "/dashboard/publisher/ad-spaces",
      icon: PanelsTopLeft,
    },
    {
      title: "Analytics",
      url: "/dashboard/publisher/analytics",
      icon: TrendingUp,
    },
    {
      title: "Earnings",
      url: "/dashboard/publisher/earnings",
      icon: IndianRupee,
    },
    {
      title: "API Keys",
      url: "/dashboard/publisher/api-keys",
      icon: Key,
    },
    {
      title: "Settings",
      url: "/dashboard/publisher/settings",
      icon: Settings,
    },
  ],
}

const advertiserData = {
  teams: [
    {
      name: "Ad Network",
      logo: Zap,
      plan: "Advertiser",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard/advertiser",
      icon: BarChart3,
      isActive: true,
    },
    {
      title: "Campaigns",
      url: "/dashboard/advertiser/campaigns",
      icon: Target,
    },
    {
      title: "Ads",
      url: "/dashboard/advertiser/ads",
      icon: ImageIcon,
    },
    {
      title: "Analytics",
      url: "/dashboard/advertiser/analytics",
      icon: TrendingUp,
    },
    {
      title: "Billing",
      url: "/dashboard/advertiser/billing",
      icon: IndianRupee,
    },
  ],
}

const adminData = {
  teams: [
    {
      name: "Ad Network",
      logo: Shield,
      plan: "Administrator",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard/admin",
      icon: BarChart3,
      isActive: true,
    },
    {
      title: "Publishers",
      url: "/dashboard/admin/publishers",
      icon: Globe,
    },
    {
      title: "Advertisers",
      url: "/dashboard/admin/advertisers",
      icon: Building2,
    },
    {
      title: "Verifications",
      url: "/dashboard/admin/verifications",
      icon: UserCheck,
    },
    {
      title: "Campaigns",
      url: "/dashboard/admin/campaigns",
      icon: CheckCircle,
    },
    {
      title: "Analytics",
      url: "/dashboard/admin/analytics",
      icon: TrendingUp,
    },
    {
      title: "Settings",
      url: "/dashboard/admin/settings",
      icon: Settings,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const isPublisher = pathname.startsWith('/dashboard/publisher')
  const isAdmin = pathname.startsWith('/dashboard/admin')
  const data = isAdmin ? adminData : (isPublisher ? publisherData : advertiserData)

  const user = {
    name: session?.user?.name || 'User',
    email: session?.user?.email || 'user@example.com',
    avatar: '', // We'll use initials instead
  }

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
