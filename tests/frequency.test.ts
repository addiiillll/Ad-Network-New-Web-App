import assert from "node:assert/strict"
import { beforeEach, mock, test } from "node:test"

const DAY = 24 * 60 * 60 * 1000

interface Row {
  fingerprint: string
  campaignId: string
  period: string
  periodStart: Date
  periodEnd: Date
  impressions: number
}

let rows: Row[] = []
const campaign = { name: "c", frequencyCap: 2, frequencyPeriod: "CAMPAIGN", createdAt: new Date("2026-01-01T09:30:00Z") }

const matches = (where: any) => (row: Row) =>
  row.fingerprint === where.fingerprint &&
  row.campaignId === where.campaignId &&
  (where.period === undefined || row.period === where.period) &&
  row.periodStart <= where.periodStart.lte &&
  row.periodEnd >= where.periodEnd.gte

;(globalThis as any).prisma = {
  campaign: { findUnique: async () => campaign },
  frequencyTracking: {
    findFirst: async ({ where }: any) => rows.find(matches(where)) ?? null,
    updateMany: async ({ where }: any) => {
      const found = rows.filter(matches(where))
      found.forEach((row) => row.impressions++)
      return { count: found.length }
    },
    create: async ({ data }: any) => { rows.push(data) },
  },
}

const visitor = { campaignId: "camp", adId: "ad", adSpaceId: "space", ipAddress: "203.0.113.7", userAgent: "Chrome" }

async function manager() {
  const { FrequencyManager } = await import("@/lib/frequency/frequency-manager")
  return FrequencyManager.getInstance()
}

beforeEach(() => {
  rows = []
  campaign.frequencyPeriod = "CAMPAIGN"
  mock.timers.reset()
  mock.timers.enable({ apis: ["Date"], now: new Date("2026-02-01T12:00:00Z") })
})

test("a CAMPAIGN cap adds up over the whole campaign", async () => {
  const frequency = await manager()

  await frequency.recordImpression(visitor)
  mock.timers.tick(3 * DAY)
  assert.equal((await frequency.checkFrequency(visitor)).currentFrequency, 1)

  await frequency.recordImpression(visitor)
  mock.timers.tick(60 * DAY)
  const check = await frequency.checkFrequency(visitor)

  assert.equal(rows.length, 1, "one saved row, found again each time")
  assert.equal(check.currentFrequency, 2)
  assert.equal(check.allowed, false)
})

test("a DAILY cap still resets the next day", async () => {
  campaign.frequencyPeriod = "DAILY"
  const frequency = await manager()

  await frequency.recordImpression(visitor)
  await frequency.recordImpression(visitor)
  assert.equal((await frequency.checkFrequency(visitor)).allowed, false)

  mock.timers.tick(DAY)
  assert.equal((await frequency.checkFrequency(visitor)).allowed, true)
})

test("changing a cap from CAMPAIGN to DAILY starts counting afresh", async () => {
  const frequency = await manager()
  await frequency.recordImpression(visitor)
  await frequency.recordImpression(visitor)

  campaign.frequencyPeriod = "DAILY"
  assert.equal((await frequency.checkFrequency(visitor)).currentFrequency, 0)
})
