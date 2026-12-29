"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Building2, Target, IndianRupee, CheckCircle, XCircle, TrendingUp } from "lucide-react";
import Link from "next/link";

interface AdvertiserDetail {
  advertiser: any;
  campaigns: any[];
  paymentOrders: any[];
  paymentTransactions: any[];
  walletTransactions: any[];
  advertiserPacing: any;
  metrics: any;
  recentActivity: any[];
  clickTracking?: any[];
}

export default function AdvertiserDetailPage() {
  const params = useParams();
  const [data, setData] = useState<AdvertiserDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdvertiser = async () => {
      try {
        const response = await fetch(`/api/admin/advertisers/${params.id}`);
        if (response.ok) {
          const advertiserData = await response.json();
          setData(advertiserData);
        }
      } catch (error) {
        console.error("Failed to fetch advertiser:", error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchAdvertiser();
    }
  }, [params.id]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-IN").format(num);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-success/12 text-success">Active</Badge>;
      case "PAUSED":
        return <Badge className="bg-warning/12 text-warning">Paused</Badge>;
      case "DRAFT":
        return <Badge variant="secondary">Draft</Badge>;
      case "PENDING_APPROVAL":
        return <Badge variant="outline">Pending Approval</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <p className="text-center text-muted-foreground">Loading advertiser details...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <p className="text-center text-muted-foreground">Advertiser not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-primary-text md:text-4xl">
            {data.advertiser.companyName}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-secondary-text">
            Advertiser details and campaign performance
          </p>
        </div>
      </div>

      {/* Advertiser Info */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Advertiser Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-medium">Status:</span>
              {data.advertiser.adminVerified ? (
                <Badge className="bg-success/12 text-success">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="outline">
                  <XCircle className="h-3 w-3 mr-1" />
                  Pending
                </Badge>
              )}
            </div>
            <div>
              <span className="font-medium">Email:</span> {data.advertiser.user.email}
            </div>
            <div>
              <span className="font-medium">Website:</span> {data.advertiser.website || "Not provided"}
            </div>
            <div>
              <span className="font-medium">Industry:</span> {data.advertiser.industry}
            </div>
            <div>
              <span className="font-medium">Balance:</span> {formatCurrency(data.advertiser.balance)}
            </div>
            <div>
              <span className="font-medium">Joined:</span> {new Date(data.advertiser.createdAt).toLocaleDateString()}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Total Spent</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{formatCurrency(data.metrics.totalSpent)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Total Impressions</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{formatNumber(data.metrics.totalImpressions)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Total Clicks</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{formatNumber(data.metrics.totalClicks)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">CTR</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{data.metrics.ctr}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Campaigns ({data.campaigns.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.campaigns.map((campaign: any) => (
              <div key={campaign.id} className="border border-border/30 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{campaign.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {campaign.pricingModel} • Budget: {formatCurrency(campaign.budget)}
                    </p>
                  </div>
                  {getStatusBadge(campaign.status)}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Impressions</p>
                    <p className="font-medium">{formatNumber(campaign.impressions)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Clicks</p>
                    <p className="font-medium">{formatNumber(campaign.clicks)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Conversions</p>
                    <p className="font-medium">{formatNumber(campaign.conversions)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Spent</p>
                    <p className="font-medium">{formatCurrency(campaign.spent)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Click Tracking & Fraud Detection */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Click Tracking & Fraud Detection</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm font-medium">Total Clicks Tracked</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{data.metrics.totalClickTracking || 0}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Fraudulent Clicks</p>
                <p className="font-display text-2xl font-semibold tracking-tight text-danger">{data.metrics.fraudulentClicks || 0}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Fraud Rate</p>
                <p className="font-display text-2xl font-semibold tracking-tight">
                  {data.metrics.totalClickTracking > 0 
                    ? ((data.metrics.fraudulentClicks / data.metrics.totalClickTracking) * 100).toFixed(2)
                    : 0
                  }%
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Platform Revenue</p>
                <p className="font-display text-2xl font-semibold tracking-tight">
                  {formatCurrency(
                    data.clickTracking?.reduce((sum: number, click: any) => sum + click.platformRevenue, 0) || 0
                  )}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Advertiser Pacing */}
      {data.advertiserPacing && (
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Pacing Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium">Daily Budget Pacing</p>
                <p className="text-sm text-muted-foreground">{data.advertiserPacing.dailyBudgetPacing}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Bid Pacing Strategy</p>
                <p className="text-sm text-muted-foreground">{data.advertiserPacing.bidPacingStrategy}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Target CTR</p>
                <p className="text-sm text-muted-foreground">{data.advertiserPacing.targetCTR}%</p>
              </div>
              <div>
                <p className="text-sm font-medium">Target Conversion Rate</p>
                <p className="text-sm text-muted-foreground">{data.advertiserPacing.targetConversionRate}%</p>
              </div>
              <div>
                <p className="text-sm font-medium">Max Bid Increase</p>
                <p className="text-sm text-muted-foreground">{(data.advertiserPacing.maxBidIncrease * 100).toFixed(0)}%</p>
              </div>
              <div>
                <p className="text-sm font-medium">Active</p>
                <Badge variant={data.advertiserPacing.isActive ? "default" : "outline"}>
                  {data.advertiserPacing.isActive ? "Yes" : "No"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment Orders */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5" />
            Payment Orders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.paymentOrders.slice(0, 10).map((order: any) => (
              <div key={order.id} className="flex justify-between items-center py-2 border-b border-border/30 last:border-0">
                <div>
                  <p className="font-medium">{order.razorpayOrderId}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString()} • {order.currency}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatCurrency(order.amount)}</p>
                  <Badge variant={order.status === "PAID" ? "default" : "outline"}>
                    {order.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Wallet Transactions */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5" />
            Wallet Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {data.walletTransactions.slice(0, 20).map((transaction: any) => (
              <div key={transaction.id} className="flex justify-between items-center py-2 border-b border-border/30 last:border-0">
                <div>
                  <p className="font-medium">{transaction.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(transaction.createdAt).toLocaleDateString()}
                    {transaction.relatedCampaign && ` • ${transaction.relatedCampaign.name}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`font-medium ${transaction.type === "CREDIT" ? "text-success" : "text-danger"}`}>
                    {transaction.type === "CREDIT" ? "+" : "-"}{formatCurrency(transaction.amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Balance: {formatCurrency(transaction.balanceAfter)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}