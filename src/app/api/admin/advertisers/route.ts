import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const verified = searchParams.get("verified");
    const industry = searchParams.get("industry") || "";

    const skip = (page - 1) * limit;

    const where: any = {};
    
    if (search) {
      where.OR = [
        { companyName: { contains: search, mode: "insensitive" } },
        { website: { contains: search, mode: "insensitive" } },
        { user: { email: { contains: search, mode: "insensitive" } } }
      ];
    }

    if (verified && verified !== "all") {
      where.adminVerified = verified === "true";
    }

    if (industry && industry !== "all") {
      where.industryId = industry;
    }

    const [advertisers, total] = await Promise.all([
      prisma.advertiserProfile.findMany({
        where,
        include: {
          user: { select: { name: true, email: true, isOnboarded: true } },
          campaigns: { select: { id: true, status: true, budget: true } }
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" }
      }),
      prisma.advertiserProfile.count({ where })
    ]);

    const advertisersWithStats = advertisers.map(advertiser => ({
      id: advertiser.id,
      name: advertiser.user.name,
      email: advertiser.user.email,
      companyName: advertiser.companyName,
      website: advertiser.website,
      industryId: advertiser.industryId,
      balance: advertiser.balance,
      adminVerified: advertiser.adminVerified,
      adminVerifiedAt: advertiser.adminVerifiedAt,
      isOnboarded: advertiser.user.isOnboarded,
      campaignsCount: advertiser.campaigns.length,
      activeCampaigns: advertiser.campaigns.filter(c => c.status === "ACTIVE").length,
      totalBudget: advertiser.campaigns.reduce((sum, c) => sum + c.budget, 0),
      createdAt: advertiser.createdAt
    }));

    return NextResponse.json({
      advertisers: advertisersWithStats,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error("Admin advertisers list error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}