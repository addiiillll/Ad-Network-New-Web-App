import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {id} = await params 

    const advertiser = await prisma.advertiserProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            emailVerified: true,
            image: true,
            role: true,
            isOnboarded: true,
            createdAt: true,
            updatedAt: true
          }
        },
        campaigns: {
          include: {
            ads: true,
            adPlacements: {
              orderBy: { createdAt: "desc" }
            },
            clickTracking: {
              take: 50,
              orderBy: { createdAt: "desc" }
            },
            frequencyTracking: {
              take: 50,
              orderBy: { createdAt: "desc" }
            },
            analytics: {
              take: 30,
              orderBy: { date: "desc" }
            }
          },
          orderBy: { createdAt: "desc" }
        },
        paymentOrders: {
          include: {
            transactions: true
          },
          orderBy: { createdAt: "desc" }
        },
        paymentTransactions: {
          include: {
            order: {
              select: {
                razorpayOrderId: true,
                amount: true
              }
            }
          },
          orderBy: { createdAt: "desc" }
        },
        walletTransactions: {
          include: {
            relatedOrder: {
              select: {
                razorpayOrderId: true
              }
            },
            relatedCampaign: {
              select: {
                name: true
              }
            }
          },
          orderBy: { createdAt: "desc" }
        },
        advertiserPacing: true,
        clickTracking: {
          take: 100,
          orderBy: { createdAt: "desc" }
        }
      }
    });

    if (!advertiser) {
      return NextResponse.json({ error: "Advertiser not found" }, { status: 404 });
    }

    // Calculate aggregated metrics
    const totalSpent = advertiser.campaigns.reduce((sum, campaign) => 
      sum + campaign.adPlacements.reduce((campaignSum, placement) => campaignSum + placement.cost, 0), 0
    );
    
    const totalImpressions = advertiser.campaigns.reduce((sum, campaign) => 
      sum + campaign.adPlacements.reduce((campaignSum, placement) => campaignSum + placement.impressions, 0), 0
    );
    
    const totalClicks = advertiser.campaigns.reduce((sum, campaign) => 
      sum + campaign.adPlacements.reduce((campaignSum, placement) => campaignSum + placement.clicks, 0), 0
    );
    
    const totalConversions = advertiser.campaigns.reduce((sum, campaign) => 
      sum + campaign.adPlacements.reduce((campaignSum, placement) => campaignSum + placement.conversions, 0), 0
    );

    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
    const conversionRate = totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;
    const costPerClick = totalClicks > 0 ? totalSpent / totalClicks : 0;
    const costPerConversion = totalConversions > 0 ? totalSpent / totalConversions : 0;

    // Recent activity from campaigns
    const recentActivity = advertiser.campaigns
      .flatMap(campaign => campaign.adPlacements.map(placement => ({
        campaignName: campaign.name,
        impressions: placement.impressions,
        clicks: placement.clicks,
        conversions: placement.conversions,
        cost: placement.cost,
        date: placement.createdAt
      })))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 20);

    return NextResponse.json({
      advertiser: {
        ...advertiser,
        user: advertiser.user
      },
      campaigns: advertiser.campaigns.map(campaign => ({
        ...campaign,
        ads: campaign.ads,
        adPlacements: campaign.adPlacements,
        clickTracking: campaign.clickTracking,
        frequencyTracking: campaign.frequencyTracking,
        analytics: campaign.analytics,
        totalImpressions: campaign.adPlacements.reduce((sum, p) => sum + p.impressions, 0),
        totalClicks: campaign.adPlacements.reduce((sum, p) => sum + p.clicks, 0),
        totalConversions: campaign.adPlacements.reduce((sum, p) => sum + p.conversions, 0),
        totalSpent: campaign.adPlacements.reduce((sum, p) => sum + p.cost, 0),
        totalRevenue: campaign.adPlacements.reduce((sum, p) => sum + p.revenue, 0)
      })),
      paymentOrders: advertiser.paymentOrders,
      paymentTransactions: advertiser.paymentTransactions,
      walletTransactions: advertiser.walletTransactions,
      advertiserPacing: advertiser.advertiserPacing,
      clickTracking: advertiser.clickTracking,
      metrics: {
        totalSpent,
        totalImpressions,
        totalClicks,
        totalConversions,
        ctr: parseFloat(ctr.toFixed(2)),
        conversionRate: parseFloat(conversionRate.toFixed(2)),
        costPerClick: parseFloat(costPerClick.toFixed(2)),
        costPerConversion: parseFloat(costPerConversion.toFixed(2)),
        activeCampaigns: advertiser.campaigns.filter(c => c.status === "ACTIVE").length,
        totalCampaigns: advertiser.campaigns.length,
        totalAds: advertiser.campaigns.reduce((sum, c) => sum + c.ads.length, 0),
        totalPaymentOrders: advertiser.paymentOrders.length,
        totalWalletTransactions: advertiser.walletTransactions.length,
        totalClickTracking: advertiser.clickTracking.length,
        fraudulentClicks: advertiser.clickTracking.filter(c => c.isFraudulent).length
      },
      recentActivity
    });

  } catch (error) {
    console.error("Advertiser detail error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}