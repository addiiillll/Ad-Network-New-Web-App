import assert from "node:assert/strict"
import { beforeEach, test } from "node:test"
import { NextRequest } from "next/server"
import { generateTrackingId, verifyTrackingId } from "@/lib/tracking-utils"

process.env.NEXTAUTH_SECRET = "test-secret"

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36"

// ---- A tiny in-memory database. Writes are lazy like Prisma's, and
// $transaction applies all of them or none.
type Write = () => void
const db = {
  campaign: { bidAmount: 100, pricingModel: "CPA", advertiserId: "advertiser" },
  advertiser: 0,
  publisher: 0,
  spend: 0,
  events: new Set<string>(),
  clicks: new Map<string, object>(),
}

const fakePrisma = {
  campaign: { findUnique: async () => db.campaign },
  adSpace: { findUnique: async () => ({ publisherId: "publisher" }) },
  clickTracking: {
    findUnique: async ({ where }: any) => db.clicks.get(where.trackingId) ?? null,
  },
  trackingEvent: {
    create: ({ data }: any): Write => () => {
      const key = `${data.serveId}:${data.type}`
      if (db.events.has(key)) throw Object.assign(new Error("duplicate"), { code: "P2002" })
      db.events.add(key)
    },
  },
  adPlacement: { update: (): Write => () => {}, upsert: (): Write => () => {} },
  campaignAnalytics: {
    upsert: ({ update }: any): Write => () => { db.spend += update.spend.increment },
  },
  publisherProfile: {
    update: ({ data }: any): Write => () => { db.publisher += data.balance.increment },
  },
  advertiserProfile: {
    update: ({ data }: any): Write => () => { db.advertiser -= data.balance.decrement },
  },
  $queryRaw: async () => [{ count: 1, resetAt: new Date() }],
  frequencyTracking: { updateMany: async () => ({ count: 1 }) },
  $transaction: async (writes: Write[]) => {
    const { advertiser, publisher, spend } = db
    try {
      writes.forEach((write) => write())
    } catch (error) {
      Object.assign(db, { advertiser, publisher, spend })
      throw error
    }
  },
}
;(globalThis as any).prisma = fakePrisma

beforeEach(() => {
  Object.assign(db, { advertiser: 1000, publisher: 0, spend: 0 })
  db.events.clear()
  db.clicks.clear()
})

async function open(event: "impression" | "conversion", trackingId: string) {
  const { GET } = event === "impression"
    ? await import("@/app/api/tracking/impression/route")
    : await import("@/app/api/tracking/conversion/route")
  return GET(new NextRequest(`https://adnet.test/api/tracking/${event}?id=${trackingId}`, {
    headers: { "user-agent": CHROME, "x-forwarded-for": "203.0.113.7" },
  }))
}

// ---- Signature and expiry

test("a tracking ID made by the server is accepted", () => {
  const check = verifyTrackingId(generateTrackingId("camp", "ad", "space"), "CLICK")
  assert.ok(check.valid)
  assert.equal(check.data.campaignId, "camp")
  assert.equal(check.data.adId, "ad")
  assert.equal(check.data.adSpaceId, "space")
})

test("made-up and edited tracking IDs are refused", () => {
  const parts = generateTrackingId("camp", "ad", "space").split("_")
  const edited = parts.map((_, i) => parts.map((part, j) => (i === j ? `${part}1` : part)).join("_"))

  for (const id of [...edited, `camp_ad_space_${Date.now()}`, "camp_ad_space_1_2_", "nonsense", ""]) {
    assert.equal(verifyTrackingId(id, "CLICK").valid, false, id)
  }
})

test("tracking IDs expire: views and clicks after a day, conversions after 30", () => {
  const now = Date.now()
  const id = generateTrackingId("camp", "ad", "space", now)

  assert.equal(verifyTrackingId(id, "IMPRESSION", now + 23 * HOUR).valid, true)
  assert.equal(verifyTrackingId(id, "IMPRESSION", now + 25 * HOUR).valid, false)
  assert.equal(verifyTrackingId(id, "CLICK", now + 25 * HOUR).valid, false)
  assert.equal(verifyTrackingId(id, "CONVERSION", now + 29 * DAY).valid, true)
  assert.equal(verifyTrackingId(id, "CONVERSION", now + 31 * DAY).valid, false)
})

// ---- Billing

test("opening the same impression URL again does not bill again", async () => {
  db.campaign = { bidAmount: 1000, pricingModel: "CPM", advertiserId: "advertiser" }
  const id = generateTrackingId("camp", "ad", "space")

  await open("impression", id)
  await open("impression", id)

  assert.equal(db.advertiser, 999)
  assert.equal(db.publisher, 0.7)
})

test("a faked impression URL is refused and bills nothing", async () => {
  db.campaign = { bidAmount: 1000, pricingModel: "CPM", advertiserId: "advertiser" }

  const response = await open("impression", `camp_ad_space_${Date.now()}`)

  assert.equal(response.status, 400)
  assert.equal(db.advertiser, 1000)
})

test("a conversion only pays after a valid click, and only once", async () => {
  db.campaign = { bidAmount: 100, pricingModel: "CPA", advertiserId: "advertiser" }
  const id = generateTrackingId("camp", "ad", "space")
  const click = { isValidated: true, isFraudulent: false, publisherId: "publisher", advertiserId: "advertiser" }

  await open("conversion", id)
  assert.equal(db.advertiser, 1000, "no click yet")

  db.clicks.set(id, { ...click, isValidated: false, isFraudulent: true })
  await open("conversion", id)
  assert.equal(db.advertiser, 1000, "fraudulent click")

  db.clicks.set(id, click)
  await open("conversion", id)
  await open("conversion", id)
  assert.equal(db.advertiser, 900)
  assert.equal(db.publisher, 70)
  assert.equal(db.spend, 100, "counts against the campaign budget")
})
