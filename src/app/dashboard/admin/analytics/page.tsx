import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, Building2, Globe } from "lucide-react";

async function getAdminAnalytics() {
  const [totalPublishers, totalAdvertisers, totalCampaigns, totalRevenue] = await Promise.all([
    prisma.publisherProfile.count(),
    prisma.advertiserProfile.count(),
    prisma.campaign.count(),
    prisma.adPlacement.aggregate({ _sum: { revenue: true } })
  ]);

  const totalImpressions = await prisma.adPlacement.aggregate({ _sum: { impressions: true } });
  const totalClicks = await prisma.adPlacement.aggregate({ _sum: { clicks: true } });
  const platformCTR = totalImpressions._sum.impressions ? 
    (totalClicks._sum.clicks! / totalImpressions._sum.impressions!) * 100 : 0;

  return {
    totalPublishers,
    totalAdvertisers,
    totalCampaigns,
    totalRevenue: totalRevenue._sum.revenue || 0,
    totalImpressions: totalImpressions._sum.impressions || 0,
    totalClicks: totalClicks._sum.clicks || 0,
    platformCTR: parseFloat(platformCTR.toFixed(2))
  };
}

export default async function AdminAnalyticsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/auth/signin");
  }

  const analytics = await getAdminAnalytics();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-IN").format(num);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-primary-text md:text-4xl">Analytics</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-secondary-text">
          Totals across all publishers and advertisers.
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Publisher earnings</CardTitle>
            <TrendingUp className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight text-foreground mb-2">{formatCurrency(analytics.totalRevenue)}</div>
            <p className="text-muted-foreground">Earned by publishers, all time</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Publishers</CardTitle>
            <Globe className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight text-foreground mb-2">{analytics.totalPublishers}</div>
            <p className="text-muted-foreground">Registered accounts</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Advertisers</CardTitle>
            <Building2 className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight text-foreground mb-2">{analytics.totalAdvertisers}</div>
            <p className="text-muted-foreground">Registered accounts</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Click-through rate</CardTitle>
            <BarChart3 className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight text-foreground mb-2">{analytics.platformCTR}%</div>
            <p className="text-muted-foreground">Clicks for every 100 impressions</p>
          </CardContent>
        </Card>
      </div>
      
      <section className="rounded-2xl border border-border bg-surface">
        <header className="border-b border-border px-6 py-5">
          <h2 className="font-display text-base font-semibold text-primary-text">All-time totals</h2>
        </header>
        <dl className="divide-y divide-border">
          {[
            { label: "Campaigns", value: analytics.totalCampaigns },
            { label: "Impressions", value: analytics.totalImpressions },
            { label: "Clicks", value: analytics.totalClicks },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 px-6 py-4 text-sm">
              <dt className="text-secondary-text">{row.label}</dt>
              <dd className="font-medium text-primary-text">{formatNumber(row.value)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}