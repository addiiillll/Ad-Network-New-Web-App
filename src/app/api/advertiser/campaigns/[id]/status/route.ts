import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== "ADVERTISER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { status } = await request.json();

    // Validate status
    const validStatuses = ["ACTIVE", "PAUSED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Get advertiser profile
    const advertiserProfile = await prisma.advertiserProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!advertiserProfile) {
      return NextResponse.json({ error: "Advertiser profile not found" }, { status: 404 });
    }

    // Check if campaign belongs to this advertiser
    const campaign = await prisma.campaign.findFirst({
      where: {
        id,
        advertiserId: advertiserProfile.id,
      },
    });

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    // Check if campaign can be activated (must be PENDING or PAUSED)
    if (status === "ACTIVE" && !["PENDING", "PAUSED"].includes(campaign.status)) {
      return NextResponse.json({ 
        error: "Campaign must be approved by admin before it can be activated" 
      }, { status: 400 });
    }

    // Update campaign status
    const updatedCampaign = await prisma.campaign.update({
      where: { id },
      data: { 
        status,
        updatedAt: new Date()
      },
    });

    return NextResponse.json({ 
      success: true, 
      message: `Campaign ${status.toLowerCase()} successfully`,
      status: updatedCampaign.status,
    });

  } catch (error) {
    console.error("Campaign status update error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
