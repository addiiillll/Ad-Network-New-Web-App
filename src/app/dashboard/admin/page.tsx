import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Users, Building2, Target } from "lucide-react";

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
  const waiting = [
    { count: stats.pendingPublishers, label: stats.pendingPublishers === 1 ? "publisher to verify" : "publishers to verify", href: "/dashboard/admin/verifications" },
    { count: stats.pendingAdvertisers, label: stats.pendingAdvertisers === 1 ? "advertiser to verify" : "advertisers to verify", href: "/dashboard/admin/verifications" },
    { count: stats.pendingCampaigns, label: stats.pendingCampaigns === 1 ? "campaign to approve" : "campaigns to approve", href: "/dashboard/admin/campaigns" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-primary-text md:text-4xl">Overview</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-secondary-text">
            Accounts, campaigns and activity across AdNet.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary">Administrator</Badge>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Publishers</CardTitle>
            <Users className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight text-foreground mb-2">{stats.totalPublishers}</div>
            <p className="text-muted-foreground">
              {stats.pendingPublishers} waiting to be verified
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Advertisers</CardTitle>
            <Building2 className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight text-foreground mb-2">{stats.totalAdvertisers}</div>
            <p className="text-muted-foreground">
              {stats.pendingAdvertisers} waiting to be verified
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Active campaigns</CardTitle>
            <Target className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight text-foreground mb-2">{stats.activeCampaigns}</div>
            <p className="text-muted-foreground">
              {stats.pendingCampaigns} waiting for approval
            </p>
          </CardContent>
        </Card>
      </div>

      <section className="rounded-2xl border border-border bg-surface">
        <header className="border-b border-border px-6 py-5">
          <h2 className="font-display text-base font-semibold text-primary-text">Waiting for you</h2>
        </header>
        <ul className="divide-y divide-border">
          {waiting.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-4 px-6 py-4">
              <p className="text-sm text-secondary-text">
                <span className="font-semibold text-primary-text">{item.count}</span> {item.label}
              </p>
              <Button asChild variant={item.count ? "default" : "outline"} size="sm">
                <Link href={item.href}>Review</Link>
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}