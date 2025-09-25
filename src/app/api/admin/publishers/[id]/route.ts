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

    const publisher = await prisma.publisherProfile.findUnique({
      where: { id},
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
        adSpaces: {
          include: {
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
            }
          },
          orderBy: { createdAt: "desc" }
        },
        domainVerification: {
          include: {
            trafficInsights: {
              take: 100,
              orderBy: { timestamp: "desc" }
            }
          }
        },
        publisherPacing: true,
        trafficInsights: {
          take: 200,
          orderBy: { timestamp: "desc" }
        },
        publisherMetrics: {
          take: 90,
          orderBy: { date: "desc" }
        },
        clickTracking: {
          take: 100,
          orderBy: { createdAt: "desc" }
        }
      }
    });

    if (!publisher) {
      return NextResponse.json({ error: "Publisher not found" }, { status: 404 });
    }

    // Calculate aggregated metrics
    const totalImpressions = publisher.adSpaces.reduce((sum, space) => 
      sum + space.adPlacements.reduce((spaceSum, placement) => spaceSum + placement.impressions, 0), 0
    );
    
    const totalClicks = publisher.adSpaces.reduce((sum, space) => 
      sum + space.adPlacements.reduce((spaceSum, placement) => spaceSum + placement.clicks, 0), 0
    );
    
    const totalRevenue = publisher.adSpaces.reduce((sum, space) => 
      sum + space.adPlacements.reduce((spaceSum, placement) => spaceSum + placement.revenue, 0), 0
    );

    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

    // Recent activity from ad placements
    const recentActivity = publisher.adSpaces
      .flatMap(space => space.adPlacements.map(placement => ({
        adSpaceName: space.name,
        impressions: placement.impressions,
        clicks: placement.clicks,
        revenue: placement.revenue,
        date: placement.createdAt
      })))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 20);

    return NextResponse.json({
      publisher: {
        ...publisher,
        apiSecret: "[HIDDEN]", // Hide sensitive data
        user: publisher.user
      },
      adSpaces: publisher.adSpaces.map(space => ({
        ...space,
        adPlacements: space.adPlacements,
        clickTracking: space.clickTracking,
        frequencyTracking: space.frequencyTracking,
        totalImpressions: space.adPlacements.reduce((sum, p) => sum + p.impressions, 0),
        totalClicks: space.adPlacements.reduce((sum, p) => sum + p.clicks, 0),
        totalRevenue: space.adPlacements.reduce((sum, p) => sum + p.revenue, 0)
      })),
      domainVerification: publisher.domainVerification,
      publisherPacing: publisher.publisherPacing,
      clickTracking: publisher.clickTracking,
      metrics: {
        totalImpressions,
        totalClicks,
        totalRevenue,
        ctr: parseFloat(ctr.toFixed(2)),
        activeAdSpaces: publisher.adSpaces.filter(space => space.isActive).length,
        totalAdSpaces: publisher.adSpaces.length,
        totalClickTracking: publisher.clickTracking.length,
        fraudulentClicks: publisher.clickTracking.filter(c => c.isFraudulent).length
      },
      trafficInsights: publisher.trafficInsights,
      publisherMetrics: publisher.publisherMetrics,
      recentActivity
    });

  } catch (error) {
    console.error("Publisher detail error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}