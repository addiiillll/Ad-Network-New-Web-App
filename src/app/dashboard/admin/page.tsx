import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Users, Building2, Target, AlertCircle, CheckCircle, Clock } from "lucide-react";

async function getAdminStats() {
  const [
    totalPublishers,
    totalAdvertisers,
    pendingPublishers,
    pendingAdvertisers,
    pendingCampaigns,
    activeCampaigns
  ] = await Promise.all([
    prisma.publisherProfile.count(),
    prisma.advertiserProfile.count(),
    prisma.publisherProfile.count({ where: { adminVerified: false } }),
    prisma.advertiserProfile.count({ where: { adminVerified: false } }),
    prisma.campaign.count({ where: { status: "PENDING_APPROVAL" } }),
    prisma.campaign.count({ where: { status: "ACTIVE" } })
  ]);

  return {
    totalPublishers,
    totalAdvertisers,
    pendingPublishers,
    pendingAdvertisers,
    pendingCampaigns,
    activeCampaigns
  };
}

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/auth/signin");
  }

  const stats = await getAdminStats();

  return (
    <div className="flex-1 space-y-12 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl sm:text-5xl lg:text-5xl font-light tracking-tight leading-tight text-foreground mb-8">
            Admin <span className="text-balance">Dashboard</span>
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Manage platform operations and oversee all network activities.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary">Administrator</Badge>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Total Publishers</CardTitle>
            <Users className="h-6 w-6 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-foreground mb-2">{stats.totalPublishers}</div>
            <p className="text-muted-foreground">
              {stats.pendingPublishers} pending verification
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Total Advertisers</CardTitle>
            <Building2 className="h-6 w-6 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-foreground mb-2">{stats.totalAdvertisers}</div>
            <p className="text-muted-foreground">
              {stats.pendingAdvertisers} pending verification
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Campaigns</CardTitle>
            <Target className="h-6 w-6 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-foreground mb-2">{stats.activeCampaigns}</div>
            <p className="text-muted-foreground">
              {stats.pendingCampaigns} pending approval
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-xl font-medium text-foreground">
              <AlertCircle className="h-6 w-6 text-orange-500" />
              Pending Verifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-foreground">Publishers</span>
              <Badge variant="outline">{stats.pendingPublishers}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-foreground">Advertisers</span>
              <Badge variant="outline">{stats.pendingAdvertisers}</Badge>
            </div>
            <Button asChild size="lg" className="w-full px-8 py-4 text-lg font-medium">
              <Link href="/dashboard/admin/verifications">Review All</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-xl font-medium text-foreground">
              <Clock className="h-6 w-6 text-blue-500" />
              Campaign Approvals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-foreground">Pending Campaigns</span>
              <Badge variant="outline">{stats.pendingCampaigns}</Badge>
            </div>
            <Button asChild size="lg" className="w-full px-8 py-4 text-lg font-medium">
              <Link href="/dashboard/admin/campaigns">Review Campaigns</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-xl font-medium text-foreground">
              <CheckCircle className="h-6 w-6 text-green-500" />
              System Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-foreground">Active Campaigns</span>
              <Badge variant="outline">{stats.activeCampaigns}</Badge>
            </div>
            <Button asChild size="lg" className="w-full px-8 py-4 text-lg font-medium" variant="outline">
              <Link href="/dashboard/admin/analytics">View Analytics</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}