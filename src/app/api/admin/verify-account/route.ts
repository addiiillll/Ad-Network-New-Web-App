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

    const { type, profileId, userId, approved, notes } = await request.json();

    if (!type || !profileId || !userId || typeof approved !== "boolean") {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const updateData = {
      adminVerified: approved,
      adminVerifiedAt: new Date(),
      adminNotes: notes || null
    };

    if (type === "publisher") {
      await prisma.publisherProfile.update({
        where: { id: profileId },
        data: updateData
      });
    } else if (type === "advertiser") {
      await prisma.advertiserProfile.update({
        where: { id: profileId },
        data: updateData
      });
    } else {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true, 
      message: `${type} ${approved ? "approved" : "rejected"} successfully` 
    });

  } catch (error) {
    console.error("Admin verification error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}