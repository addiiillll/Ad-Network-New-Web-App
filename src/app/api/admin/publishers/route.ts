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
    const category = searchParams.get("category") || "";

    const skip = (page - 1) * limit;

    const where: any = {};
    
    if (search) {
      where.OR = [
        { websiteName: { contains: search, mode: "insensitive" } },
        { websiteUrl: { contains: search, mode: "insensitive" } },
        { user: { email: { contains: search, mode: "insensitive" } } }
      ];
    }

    if (verified && verified !== "all") {
      where.adminVerified = verified === "true";
    }

    if (category && category !== "all") {
      where.category = category;
    }

    const [publishers, total] = await Promise.all([
      prisma.publisherProfile.findMany({
        where,
        include: {
          user: { select: { name: true, email: true, isOnboarded: true } },
          adSpaces: { select: { id: true, isActive: true } },
          domainVerification: { select: { isVerified: true, verifiedAt: true } },
          category: { select: { name: true } }
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" }
      }),
      prisma.publisherProfile.count({ where })
    ]);

    const publishersWithStats = publishers.map(publisher => ({
      id: publisher.id,
      name: publisher.user.name,
      email: publisher.user.email,
      websiteName: publisher.websiteName,
      websiteUrl: publisher.websiteUrl,
      category: publisher.category.name,
      region: publisher.region,
      monthlyTraffic: publisher.monthlyTraffic,
      claimedTrafficTier: publisher.claimedTrafficTier,
      actualTrafficTier: publisher.actualTrafficTier,
      isTrafficVerified: publisher.isTrafficVerified,
      balance: publisher.balance,
      adminVerified: publisher.adminVerified,
      adminVerifiedAt: publisher.adminVerifiedAt,
      isActive: publisher.isActive,
      isOnboarded: publisher.user.isOnboarded,
      isDomainVerified: publisher.domainVerification?.isVerified || false,
      domainVerifiedAt: publisher.domainVerification?.verifiedAt,
      adSpacesCount: publisher.adSpaces.length,
      activeAdSpaces: publisher.adSpaces.filter(space => space.isActive).length,
      createdAt: publisher.createdAt
    }));

    return NextResponse.json({
      publishers: publishersWithStats,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error("Admin publishers list error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}