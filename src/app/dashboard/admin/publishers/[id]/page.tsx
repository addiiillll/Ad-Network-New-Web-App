"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Globe, CheckCircle, XCircle, Target } from "lucide-react";
import Link from "next/link";

interface PublisherDetail {
  publisher: any;
  adSpaces: any[];
  domainVerification: any;
  publisherPacing: any;
  metrics: any;
  trafficInsights: any[];
  publisherMetrics: any[];
  recentActivity: any[];
  clickTracking?: any[];
}

export default function PublisherDetailPage() {
  const params = useParams();
  const [data, setData] = useState<PublisherDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPublisher = async () => {
      try {
        const response = await fetch(`/api/admin/publishers/${params.id}`);
        if (response.ok) {
          const publisherData = await response.json();
          setData(publisherData);
        }
      } catch (error) {
        console.error("Failed to fetch publisher:", error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchPublisher();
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

  if (loading) {
    return (
      <div className="space-y-6">
        <p className="text-center text-muted-foreground">Loading publisher details...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <p className="text-center text-muted-foreground">Publisher not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/admin/publishers">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Link>
        </Button>
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-primary-text md:text-4xl">
            {data.publisher.websiteName}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-secondary-text">
            Publisher details and performance metrics
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Publisher Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-medium">Status:</span>
              {data.publisher.adminVerified ? (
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
              <span className="font-medium">Email:</span> {data.publisher.user.email}
            </div>
            <div>
              <span className="font-medium">Website:</span> {data.publisher.websiteUrl}
            </div>
            <div>
              <span className="font-medium">Category:</span> {data.publisher.category}
            </div>
            <div>
              <span className="font-medium">Region:</span> {data.publisher.region}
            </div>
            <div>
              <span className="font-medium">Monthly Traffic:</span> {formatNumber(data.publisher.monthlyTraffic)}
            </div>
            <div>
              <span className="font-medium">Balance:</span> {formatCurrency(data.publisher.balance)}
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
                <p className="text-sm font-medium text-foreground">Total Impressions</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{formatNumber(data.metrics.totalImpressions)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Total Clicks</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{formatNumber(data.metrics.totalClicks)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Total Revenue</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{formatCurrency(data.metrics.totalRevenue)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">CTR</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{data.metrics.ctr}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Ad Spaces ({data.adSpaces.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.adSpaces.map((adSpace: any) => (
              <div key={adSpace.id} className="border border-border/30 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{adSpace.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {adSpace.format} • {adSpace.width}x{adSpace.height} • {adSpace.position}
                    </p>
                  </div>
                  <Badge variant={adSpace.isActive ? "default" : "secondary"}>
                    {adSpace.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Impressions</p>
                    <p className="font-medium">{formatNumber(adSpace.impressions)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Clicks</p>
                    <p className="font-medium">{formatNumber(adSpace.clicks)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Revenue</p>
                    <p className="font-medium">{formatCurrency(adSpace.revenue)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {data.domainVerification && (
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Domain Verification
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium">Domain</p>
                <p className="text-sm text-muted-foreground">{data.domainVerification.domain}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Status</p>
                <Badge variant={data.domainVerification.isVerified ? "default" : "outline"}>
                  {data.domainVerification.isVerified ? "Verified" : "Pending"}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium">Method</p>
                <p className="text-sm text-muted-foreground">{data.domainVerification.method}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Verified At</p>
                <p className="text-sm text-muted-foreground">
                  {data.domainVerification.verifiedAt 
                    ? new Date(data.domainVerification.verifiedAt).toLocaleDateString()
                    : "Not verified"
                  }
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Last Checked</p>
                <p className="text-sm text-muted-foreground">
                  {data.domainVerification.lastChecked 
                    ? new Date(data.domainVerification.lastChecked).toLocaleDateString()
                    : "Never"
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-border">
        <CardHeader>
          <CardTitle>Traffic Verification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm font-medium">Claimed Tier</p>
              <p className="text-sm text-muted-foreground">{data.publisher.claimedTrafficTier || "Not set"}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Actual Tier</p>
              <p className="text-sm text-muted-foreground">{data.publisher.actualTrafficTier || "Not calculated"}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Verified</p>
              <Badge variant={data.publisher.isTrafficVerified ? "default" : "outline"}>
                {data.publisher.isTrafficVerified ? "Yes" : "No"}
              </Badge>
            </div>
            <div>
              <p className="text-sm font-medium">Discrepancy</p>
              <p className="text-sm text-muted-foreground">
                {data.publisher.trafficDiscrepancy ? `${data.publisher.trafficDiscrepancy}%` : "N/A"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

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
            {data.clickTracking && data.clickTracking.length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium mb-3">Recent Click Tracking</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {data.clickTracking.slice(0, 20).map((click: any) => (
                    <div key={click.id} className="flex justify-between items-center py-2 border-b border-border/30 last:border-0">
                      <div>
                        <p className="text-sm font-medium">Click ID: {click.trackingId}</p>
                        <p className="text-xs text-muted-foreground">
                          {click.ipAddress} • {click.deviceType} • {click.country}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant={click.isFraudulent ? "destructive" : "default"}>
                          {click.isFraudulent ? "Fraud" : "Valid"}
                        </Badge>
                        <p className="text-xs text-muted-foreground">
                          {formatCurrency(click.publisherRevenue)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {data.publisherPacing && (
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Pacing Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium">Daily Revenue Pacing</p>
                <p className="text-sm text-muted-foreground">{data.publisherPacing.dailyRevenuePacing}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Ad Serving Strategy</p>
                <p className="text-sm text-muted-foreground">{data.publisherPacing.adServingStrategy}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Min Fill Rate</p>
                <p className="text-sm text-muted-foreground">{(data.publisherPacing.minFillRate * 100).toFixed(0)}%</p>
              </div>
              <div>
                <p className="text-sm font-medium">Max Ad Frequency</p>
                <p className="text-sm text-muted-foreground">{data.publisherPacing.maxAdFrequency}/hour</p>
              </div>
              <div>
                <p className="text-sm font-medium">Min Quality Score</p>
                <p className="text-sm text-muted-foreground">{data.publisherPacing.minAdQualityScore}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Active</p>
                <Badge variant={data.publisherPacing.isActive ? "default" : "outline"}>
                  {data.publisherPacing.isActive ? "Yes" : "No"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-border">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.recentActivity.slice(0, 10).map((activity: any, index: number) => (
              <div key={index} className="flex justify-between items-center py-2 border-b border-border/30 last:border-0">
                <div>
                  <p className="font-medium">{activity.adSpaceName}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatNumber(activity.impressions)} impressions • {formatNumber(activity.clicks)} clicks
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatCurrency(activity.revenue)}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(activity.date).toLocaleDateString()}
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