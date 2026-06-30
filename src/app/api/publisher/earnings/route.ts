import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Next automatic payout run: the upcoming 1st or 15th of the month.
function nextPayoutDate(now: Date): Date {
  const year = now.getFullYear()
  const month = now.getMonth()
  const day = now.getDate()
  if (day < 15) return new Date(year, month, 15)
  return new Date(year, month + 1, 1)
}

// GET /api/publisher/earnings - real earnings time series, balance, and payout history
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    if (session.user.role !== "PUBLISHER") {
      return NextResponse.json(
        { message: "Only publishers can access this endpoint" },
        { status: 403 }
      )
    }

    const publisherProfile = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id },
    })
    if (!publisherProfile) {
      return NextResponse.json({ message: "Publisher profile not found" }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const from = searchParams.get("from")
    const to = searchParams.get("to")

    // Real earnings come from validated click revenue attributed to this publisher.
    const clicks = await prisma.clickTracking.findMany({
      where: {
        publisherId: publisherProfile.id,
        ...(from && to ? { clickedAt: { gte: new Date(from), lte: new Date(to) } } : {}),
      },
      select: { clickedAt: true, publisherRevenue: true },
      orderBy: { clickedAt: "asc" },
    })

    const dailyData = new Map<string, { date: string; earnings: number; clicks: number }>()
    for (const click of clicks) {
      const date = click.clickedAt.toISOString().split("T")[0]
      const day = dailyData.get(date) ?? { date, earnings: 0, clicks: 0 }
      day.earnings += click.publisherRevenue
      day.clicks += 1
      dailyData.set(date, day)
    }

    const earnings = Array.from(dailyData.values())
      .map((d) => ({ ...d, earnings: parseFloat(d.earnings.toFixed(2)) }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    const payouts = await prisma.payout.findMany({
      where: { publisherId: publisherProfile.id },
      orderBy: { requestedAt: "desc" },
    })

    return NextResponse.json({
      balance: parseFloat(publisherProfile.balance.toFixed(2)),
      minimumPayout: publisherProfile.minimumPayout,
      payoutMethod: publisherProfile.payoutMethod,
      nextPayoutDate: nextPayoutDate(new Date()).toISOString(),
      earnings,
      payouts: payouts.map((p) => ({
        id: p.id,
        amount: parseFloat(p.amount.toFixed(2)),
        status: p.status,
        method: p.method,
        requestedAt: p.requestedAt.toISOString(),
        processedAt: p.processedAt ? p.processedAt.toISOString() : null,
      })),
    })
  } catch (error) {
    console.error("Publisher earnings error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

// POST /api/publisher/earnings - request a payout of the current balance
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    if (session.user.role !== "PUBLISHER") {
      return NextResponse.json(
        { message: "Only publishers can access this endpoint" },
        { status: 403 }
      )
    }

    const publisherProfile = await prisma.publisherProfile.findUnique({
      where: { userId: session.user.id },
    })
    if (!publisherProfile) {
      return NextResponse.json({ message: "Publisher profile not found" }, { status: 404 })
    }

    if (publisherProfile.balance < publisherProfile.minimumPayout) {
      return NextResponse.json(
        {
          message: `A minimum balance of $${publisherProfile.minimumPayout.toFixed(
            2
          )} is required to request a payout.`,
        },
        { status: 400 }
      )
    }

    // Move the full available balance into a pending payout, atomically.
    const amount = publisherProfile.balance
    const [payout] = await prisma.$transaction([
      prisma.payout.create({
        data: {
          publisherId: publisherProfile.id,
          amount,
          method: publisherProfile.payoutMethod,
          status: "pending",
        },
      }),
      prisma.publisherProfile.update({
        where: { id: publisherProfile.id },
        data: { balance: 0 },
      }),
    ])

    return NextResponse.json({
      message: "Payout requested successfully",
      payout: {
        id: payout.id,
        amount: parseFloat(payout.amount.toFixed(2)),
        status: payout.status,
        method: payout.method,
        requestedAt: payout.requestedAt.toISOString(),
        processedAt: null,
      },
    })
  } catch (error) {
    console.error("Publisher payout request error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
