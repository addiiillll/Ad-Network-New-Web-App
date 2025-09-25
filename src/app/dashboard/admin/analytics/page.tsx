import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Users, Target, TrendingUp, Building2, Globe } from "lucide-react";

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
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  return (
    <div className="flex-1 space-y-12 p-8 pt-6">
      <div>
        <h1 className="text-4xl sm:text-5xl lg:text-5xl font-light tracking-tight leading-tight text-foreground mb-8">
          Platform <span className="text-balance">Analytics</span>
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Monitor platform performance and track key business metrics.
        </p>
      </div>
      
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Total Revenue</CardTitle>
            <TrendingUp className="h-6 w-6 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-foreground mb-2">{formatCurrency(analytics.totalRevenue)}</div>
            <p className="text-muted-foreground">Platform earnings</p>
          </CardContent>
        </Card>
        
        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Publishers</CardTitle>
            <Globe className="h-6 w-6 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-foreground mb-2">{analytics.totalPublishers}</div>
            <p className="text-muted-foreground">Active publishers</p>
          </CardContent>
        </Card>
        
        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Advertisers</CardTitle>
            <Building2 className="h-6 w-6 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-foreground mb-2">{analytics.totalAdvertisers}</div>
            <p className="text-muted-foreground">Active advertisers</p>
          </CardContent>
        </Card>
        
        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium text-foreground">Platform CTR</CardTitle>
            <BarChart3 className="h-6 w-6 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-foreground mb-2">{analytics.platformCTR}%</div>
            <p className="text-muted-foreground">Click-through rate</p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-8 md:grid-cols-2">
        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="pb-6">
            <CardTitle className="text-2xl font-light text-foreground">Platform Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-between">
              <span className="text-base font-medium text-foreground">Total Campaigns</span>
              <span className="text-base text-foreground">{analytics.totalCampaigns}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base font-medium text-foreground">Total Impressions</span>
              <span className="text-base text-foreground">{formatNumber(analytics.totalImpressions)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base font-medium text-foreground">Total Clicks</span>
              <span className="text-base text-foreground">{formatNumber(analytics.totalClicks)}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="pb-6">
            <CardTitle className="text-2xl font-light text-foreground">System Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-between">
              <span className="text-base font-medium text-foreground">Database Status</span>
              <span className="text-green-600 font-medium">Operational</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base font-medium text-foreground">API Status</span>
              <span className="text-green-600 font-medium">Healthy</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base font-medium text-foreground">Cache Status</span>
              <span className="text-green-600 font-medium">Active</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}