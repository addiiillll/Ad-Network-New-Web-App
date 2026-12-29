import assert from "node:assert/strict"
import { beforeEach, test } from "node:test"
import type { BidRequest } from "@/lib/bidding/bidding-engine"

process.env.NEXTAUTH_SECRET = "test-secret"

let campaigns: any[] = []
;(globalThis as any).prisma = {
  adSpace: { findUnique: async () => ({ id: "space" }) },
  campaign: { findMany: async () => campaigns },
  campaignAnalytics: { groupBy: async () => [] },
  $queryRaw: async () => [{ count: 1, resetAt: new Date() }],
}

function campaign(id: string, bidAmount: number) {
  return {
    id,
    name: id,
    bidAmount,
    pricingModel: "CPC",
    budget: 10000,
    dailyBudget: null,
    targetCategories: [],
    geoTargetingType: "GLOBAL",
    ads: [{ id: `${id}-ad`, campaignId: id, format: "BANNER", width: 728, height: 90 }],
    analytics: [],
    advertiser: { balance: 10000 },
  }
}

const request: BidRequest = {
  adSpaceId: "space",
  publisherId: "publisher",
  format: "BANNER",
  width: 728,
  height: 90,
  position: "header",
  publisherRegion: "Asia",
  publisherCategoryId: "news",
  userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36",
  ipAddress: "203.0.113.7",
  referrer: "https://example.com/",
  timestamp: new Date(),
}

async function engine() {
  const { BiddingEngine } = await import("@/lib/bidding/bidding-engine")
  return BiddingEngine.getInstance()
}

beforeEach(() => {
  campaigns = [campaign("five", 5), campaign("fifty", 50), campaign("ten", 10)]
})

test("sites with dev, test or staging in their address get ads", async () => {
  for (const referrer of ["https://nesteddev.com/", "https://latestnews.in/", "https://me.dev/", "https://a.com/staging"]) {
    const result = await (await engine()).processBidRequest({ ...request, referrer })
    assert.equal(result.success, true, referrer)
  }
})

test("a ₹50 bid beats a ₹5 bid", async () => {
  const result = await (await engine()).processBidRequest(request)
  assert.equal(result.ad?.campaignId, "fifty")
})

test("bids are ranked against the highest bid in the auction", async () => {
  const offered: { campaignId: string; score: number }[] = []
  await (await engine()).processBidRequest(request, async (bid) => {
    offered.push(bid)
    return false
  })

  assert.deepEqual(offered.map((bid) => bid.campaignId), ["fifty", "ten", "five"])
  // Only the bids differ, and the bid is worth 0.45 of the score
  assert.ok(Math.abs(offered[0].score - offered[2].score - 0.45 * (1 - 5 / 50)) < 1e-9)
})

test("when the winner has reached its cap the next campaign is shown", async () => {
  const result = await (await engine()).processBidRequest(request, async (bid) => bid.campaignId !== "fifty")
  assert.equal(result.success, true)
  assert.equal(result.ad?.campaignId, "ten")
})

test("when every campaign has reached its cap the result says so", async () => {
  const result = await (await engine()).processBidRequest(request, async () => false)
  assert.equal(result.success, false)
  assert.equal(result.frequencyBlocked, true)
})
