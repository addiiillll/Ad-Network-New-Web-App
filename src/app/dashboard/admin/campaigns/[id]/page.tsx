"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Target, IndianRupee, Eye, MousePointer, TrendingUp, User, Check, X } from "lucide-react";
import { toast } from "sonner";

interface CampaignDetail {
  id: string;
  name: string;
  description?: string;
  status: string;
  pricingModel: string;
  budget: number;
  dailyBudget?: number;
  bidAmount: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  costPerClick: number;
  targetRegions: string[];
  targetCategories: string[];
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  advertiser: {
    id?: string;
    companyName: string;
    user: {
      email: string;
    };
  };
  advertiserId?: string;
  ads: any[];
}

export default function CampaignDetailPage() {
  const params = useParams();
  const [campaign, setCampaign] = useState<CampaignDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isApproving, setIsApproving] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchCampaign();
    }
  }, [params.id]);

  const fetchCampaign = async () => {
    try {
      const response = await fetch(`/api/admin/campaigns/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setCampaign(data.campaign);
      }
    } catch (error) {
      console.error("Failed to fetch campaign:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReject = async (action: 'approve' | 'reject') => {
    if (!campaign) return;
    
    setIsApproving(true);
    try {
      const response = await fetch('/api/admin/approve-campaign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          campaignId: campaign.id,
          approved: action === 'approve'
        }),
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(result.message);
        fetchCampaign(); // Refresh campaign data
      } else {
        throw new Error(`Failed to ${action} campaign`);
      }
    } catch (error) {
      console.error(`Failed to ${action} campaign:`, error);
      toast.error(`Failed to ${action} campaign`);
    } finally {
      setIsApproving(false);
    }
  };

  const formatCurrency = (amount: number | null | undefined) => {
    const value = amount || 0;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(value);
  };

  const formatNumber = (num: number | null | undefined) => {
    const value = num || 0;
    return new Intl.NumberFormat("en-IN").format(value);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-success/12 text-success">Active</Badge>;
      case "PAUSED":
        return <Badge className="bg-warning/12 text-warning">Paused</Badge>;
      case "PENDING_APPROVAL":
        return <Badge className="bg-warning/12 text-warning">Pending Approval</Badge>;
      case "PENDING":
        return <Badge className="bg-info/12 text-info">Approved - Ready to Activate</Badge>;
      case "REJECTED":
        return <Badge variant="destructive">Rejected</Badge>;
      case "COMPLETED":
        return <Badge className="bg-info/12 text-info">Completed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <p className="text-center text-muted-foreground">Loading campaign details...</p>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="space-y-6">
        <p className="text-center text-muted-foreground">Campaign not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-primary-text md:text-4xl">
            {campaign.name}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-secondary-text">
            Campaign details and performance metrics
          </p>
        </div>
        <div className="flex gap-4">
          <Link href={`/dashboard/admin/verifications/${campaign.advertiser.id}`}>
            <Button variant="outline" size="lg" className="px-6 py-3">
              <User className="mr-2 h-4 w-4" />
              View Advertiser Profile
            </Button>
          </Link>
          {campaign.status === 'PENDING_APPROVAL' && (
            <div className="flex gap-2">
              <Button 
                onClick={() => handleApproveReject('approve')}
                disabled={isApproving}
                size="lg"
                className="px-6 py-3"
              >
                <Check className="mr-2 h-4 w-4" />
                {isApproving ? 'Processing...' : 'Approve'}
              </Button>
              <Button 
                onClick={() => handleApproveReject('reject')}
                disabled={isApproving}
                variant="destructive"
                size="lg"
                className="px-6 py-3"
              >
                <X className="mr-2 h-4 w-4" />
                Reject
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Campaign Overview */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Campaign Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-medium">Status:</span>
              {getStatusBadge(campaign.status)}
            </div>
            <div>
              <span className="font-medium">Advertiser:</span> {campaign.advertiser.companyName}
            </div>
            <div>
              <span className="font-medium">Email:</span> {campaign.advertiser.user.email}
            </div>
            <div>
              <span className="font-medium">Pricing Model:</span> {campaign.pricingModel}
            </div>
            <div>
              <span className="font-medium">Bid Amount:</span> {formatCurrency(campaign.bidAmount)}
            </div>
            <div>
              <span className="font-medium">Created:</span> {new Date(campaign.createdAt).toLocaleDateString()}
            </div>
            {campaign.description && (
              <div>
                <span className="font-medium">Description:</span>
                <p className="text-sm text-muted-foreground mt-1">{campaign.description}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5" />
              Budget & Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Total Budget</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{formatCurrency(campaign.budget)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Daily Budget</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{formatCurrency(campaign.dailyBudget)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Total Spent</p>
                <p className="font-display text-2xl font-semibold tracking-tight">{formatCurrency(campaign.spent)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Budget Used</p>
                <p className="font-display text-2xl font-semibold tracking-tight">
                  {campaign.budget > 0
                    ? (((campaign.spent || 0) / campaign.budget) * 100).toFixed(1)
                    : '0.0'
                  }%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium">Impressions</CardTitle>
            <Eye className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight">{formatNumber(campaign.impressions)}</div>
            <p className="text-xs text-muted-foreground">Total views</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium">Clicks</CardTitle>
            <MousePointer className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight">{formatNumber(campaign.clicks)}</div>
            <p className="text-xs text-muted-foreground">Total clicks</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium">CTR</CardTitle>
            <TrendingUp className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight">
              {campaign.impressions && campaign.clicks
                ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2)
                : '0.00'
              }%
            </div>
            <p className="text-xs text-muted-foreground">Click-through rate</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-medium">Conversions</CardTitle>
            <Target className="size-4 text-muted-text" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold tracking-tight">{formatNumber(campaign.conversions)}</div>
            <p className="text-xs text-muted-foreground">Total conversions</p>
          </CardContent>
        </Card>
      </div>

      {/* Targeting & Schedule */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Targeting</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium">Target Regions</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {campaign.targetRegions.map((region, index) => (
                  <Badge key={index} variant="outline">{region}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">Target Categories</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {campaign.targetCategories.map((category, index) => (
                  <Badge key={index} variant="outline">{category}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Schedule
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium">Start Date</p>
              <p className="text-sm text-muted-foreground">
                {campaign.startDate
                  ? new Date(campaign.startDate).toLocaleDateString()
                  : "Not set"
                }
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">End Date</p>
              <p className="text-sm text-muted-foreground">
                {campaign.endDate
                  ? new Date(campaign.endDate).toLocaleDateString()
                  : "Not set"
                }
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Duration</p>
              <p className="text-sm text-muted-foreground">
                {campaign.startDate && campaign.endDate
                  ? `${Math.ceil((new Date(campaign.endDate).getTime() - new Date(campaign.startDate).getTime()) / (1000 * 60 * 60 * 24))} days`
                  : "Not set"
                }
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ads */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Ads ({campaign.ads.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {campaign.ads.map((ad: any) => (
              <div key={ad.id} className="border border-border/30 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{ad.title}</h4>
                    <p className="text-sm text-muted-foreground">{ad.format}</p>
                    {ad.description && (
                      <p className="text-sm text-muted-foreground mt-1">{ad.description}</p>
                    )}
                  </div>
                  <Badge variant={ad.isActive ? "default" : "secondary"}>
                    {ad.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                {ad.imageUrl && (
                  <div className="mt-3 w-full max-w-sm">
                    <Image
                      src={ad.imageUrl}
                      alt={ad.title}
                      width={300}
                      height={200}
                      className="w-full h-auto max-h-32 object-contain border rounded"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}