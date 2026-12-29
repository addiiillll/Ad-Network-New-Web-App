import assert from "node:assert/strict"
import { beforeEach, mock, test } from "node:test"

// ---- In-memory stand-in for the rate_limits and tracking_events tables
const limits = new Map<string, { count: number; resetAt: Date }>()
const views = new Set<string>()

;(globalThis as any).prisma = {
  $queryRaw: async (_sql: TemplateStringsArray, key: string, windowMs: number) => {
    const row = limits.get(key)
    const next = row && row.resetAt > new Date()
      ? { count: row.count + 1, resetAt: row.resetAt }
      : { count: 1, resetAt: new Date(Date.now() + windowMs) }
    limits.set(key, next)
    return [next]
  },
  $executeRaw: async () => 0,
  rateLimit: {
    findUnique: async ({ where }: any) => limits.get(where.key) ?? null,
    upsert: async ({ create }: any) => { limits.set(create.key, create) },
  },
  trackingEvent: {
    findUnique: async ({ where }: any) => (views.has(where.serveId_type.serveId) ? {} : null),
  },
}

const click = {
  serveId: "seen",
  adId: "ad",
  adSpaceId: "space",
  campaignId: "camp",
  ipAddress: "203.0.113.7",
  userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36",
  timestamp: new Date(),
}

async function engine() {
  return (await import("@/lib/fraud-prevention")).fraudPrevention
}

beforeEach(() => {
  limits.clear()
  views.clear()
  views.add("seen")
  mock.timers.reset()
  mock.timers.enable({ apis: ["Date"], now: new Date("2026-02-01T12:00:00Z") })
})

test("a click long after the ad was seen is still valid", async () => {
  mock.timers.tick(3 * 60 * 60 * 1000)
  assert.equal((await (await engine()).validateClick(click)).isValid, true)
})

test("a click on an ad that was never seen is refused", async () => {
  assert.equal((await (await engine()).validateClick({ ...click, serveId: "unseen" })).isValid, false)
})

test("a fourth click within a minute is refused, and the IP stays suspicious for an hour", async () => {
  const fraud = await engine()
  const results = []
  for (let i = 0; i < 4; i++) results.push((await fraud.validateClick(click)).isValid)
  assert.deepEqual(results, [true, true, true, false])

  mock.timers.tick(30 * 60 * 1000)
  assert.equal((await fraud.validateClick(click)).reason, "Known suspicious IP address")
  mock.timers.tick(31 * 60 * 1000)
  assert.equal((await fraud.validateClick(click)).isValid, true)
})
