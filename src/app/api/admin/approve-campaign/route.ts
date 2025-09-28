import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { campaignId, approved, notes } = await request.json();

    if (!campaignId || typeof approved !== "boolean") {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const newStatus = approved ? "PENDING" : "REJECTED";

    await prisma.campaign.update({
      where: { id: campaignId },
      data: { 
        status: newStatus,
        updatedAt: new Date()
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: approved 
        ? "Campaign approved successfully. The advertiser can now activate it." 
        : "Campaign rejected successfully." 
    });

  } catch (error) {
    console.error("Campaign approval error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}