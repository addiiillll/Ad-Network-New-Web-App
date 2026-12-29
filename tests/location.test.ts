import assert from "node:assert/strict"
import { test } from "node:test"

process.env.NEXTAUTH_SECRET = "test-secret"

const countries = [{ id: "in", code: "IN" }, { id: "sg", code: "SG" }, { id: "us", code: "US" }]
const states = [
  { id: "ka", countryId: "in", code: "KA" },
  { id: "up", countryId: "in", code: "UP" },
  { id: "mh", countryId: "in", code: "MH" },
  { id: "od", countryId: "in", code: "OD" },
  { id: "ny", countryId: "us", code: "NY" },
]
const cities = [
  { id: "bengaluru", stateId: "ka", name: "Bengaluru Urban" },
  { id: "noida", stateId: "up", name: "Gautam Buddha Nagar" },
  { id: "mumbai", stateId: "mh", name: "Mumbai" },
  { id: "suburban", stateId: "mh", name: "Mumbai Suburban" },
  { id: "khordha", stateId: "od", name: "Khordha" },
  { id: "nyc", stateId: "ny", name: "New York City" },
]
const postalCodes = [
  { pincode: "400050", stateId: "mh", cityId: "suburban" },
  { pincode: "752054", stateId: "od", cityId: "khordha" },
]
const byId = (rows: any[], ids: string[]) => rows.filter((row) => ids.includes(row.id))

;(globalThis as any).prisma = {
  country: { findUnique: async ({ where }: any) => countries.find((row) => row.code === where.code) ?? null },
  state: {
    findUnique: async ({ where: { countryId_code: key } }: any) =>
      states.find((row) => row.countryId === key.countryId && row.code === key.code) ?? null,
  },
  city: {
    findMany: async ({ where }: any) =>
      where.id
        ? byId(cities, where.id.in)
        : cities.filter((row) => row.stateId === where.stateId &&
            where.OR.some((or: any) => or.name.equals.toLowerCase() === row.name.toLowerCase())),
    count: async ({ where }: any) => byId(cities, where.id.in).length,
  },
  postalCode: {
    findMany: async ({ where }: any) =>
      postalCodes.filter((row) => row.pincode === where.pincode &&
        states.find((state) => state.id === row.stateId)?.countryId === where.state.countryId),
    groupBy: async ({ where }: any) => postalCodes.filter((row) => where.pincode.in.includes(row.pincode)),
  },
}

async function locate(country: string, region?: string, city?: string, postalCode?: string) {
  const { resolveVisitorLocation } = await import("@/lib/visitor-location")
  const values: Record<string, string | undefined> = {
    "x-vercel-ip-country": country,
    "x-vercel-ip-country-region": region,
    "x-vercel-ip-city": city && encodeURIComponent(city),
    "x-vercel-ip-postal-code": postalCode,
  }
  return resolveVisitorLocation({ get: (name) => values[name] ?? null })
}

async function shows(type: string, targets: object, visitor: object) {
  const { GeographicMatcher } = await import("@/lib/bidding/geographic-matcher")
  const none = { targetCountries: [], targetStates: [], targetCities: [], targetPincodes: [] }
  return (await GeographicMatcher.getInstance()
    .matchCampaignToLocation({ geoTargetingType: type, ...none, ...targets }, visitor)).matches
}

test("a city listed under its district name is found by its everyday name", async () => {
  assert.deepEqual((await locate("IN", "KA", "Bengaluru")).cityIds, ["bengaluru"])
  assert.deepEqual((await locate("IN", "KA", "Bangalore")).cityIds, ["bengaluru"])
  assert.deepEqual((await locate("IN", "UP", "Noida")).cityIds, ["noida"])
  assert.deepEqual((await locate("US", "NY", "New York")).cityIds, ["nyc"])
})

test("Mumbai covers both Mumbai districts", async () => {
  assert.deepEqual((await locate("IN", "MH", "Mumbai")).cityIds, ["mumbai", "suburban"])
})

test("older state codes still find the state", async () => {
  assert.equal((await locate("IN", "OR", "Bhubaneswar")).stateId, "od")
})

test("the pincode finds the district when the city name is unknown", async () => {
  assert.deepEqual((await locate("IN", "OD", "Jatni", "752054")).cityIds, ["khordha"])
  assert.deepEqual((await locate("IN", "OD", "Somewhere New")).cityIds, [])
})

test("the same code in another country is not an Indian pincode", async () => {
  const mumbai = await locate("IN", "MH", "Mumbai", "400050")
  const singapore = await locate("SG", undefined, "Singapore", "400050")
  assert.equal(mumbai.pincode, "400050")
  assert.equal(singapore.pincode, undefined)
  assert.equal(await shows("PINCODE", { targetPincodes: ["400050"] }, mumbai), true)
  assert.equal(await shows("PINCODE", { targetPincodes: ["400050"] }, singapore), false)
})

test("each level shows the ad only inside the chosen places", async () => {
  const visitor = await locate("IN", "KA", "Bengaluru")
  assert.equal(await shows("GLOBAL", {}, {}), true)
  assert.equal(await shows("COUNTRY", { targetCountries: ["in"] }, visitor), true)
  assert.equal(await shows("COUNTRY", { targetCountries: ["us"] }, visitor), false)
  assert.equal(await shows("STATE", { targetStates: ["ka"] }, visitor), true)
  assert.equal(await shows("STATE", { targetStates: ["mh"] }, visitor), false)
  assert.equal(await shows("CITY", { targetCities: ["bengaluru"] }, visitor), true)
  assert.equal(await shows("CITY", { targetCities: ["mumbai"] }, visitor), false)
})

test("a visitor with no known location only sees worldwide campaigns", async () => {
  const visitor = await locate("")
  assert.equal(await shows("COUNTRY", { targetCountries: ["in"] }, visitor), false)
  assert.equal(await shows("CITY", { targetCities: ["mumbai"] }, visitor), false)
})

test("campaigns are saved with place names, and unknown places are refused", async () => {
  const { findGeoTargetProblem, getTargetNames } = await import("@/lib/campaign-targeting")
  const none = { targetCountries: [], targetStates: [], targetCities: [], targetPincodes: [] }
  const chosen = { ...none, geoTargetingType: "CITY", targetCities: ["mumbai", "bengaluru"] }
  assert.equal(await findGeoTargetProblem(chosen), null)
  assert.deepEqual(await getTargetNames(chosen), ["Mumbai", "Bengaluru Urban"])
  assert.equal(await findGeoTargetProblem({ ...none, geoTargetingType: "CITY" }), "Select at least one city")
  assert.equal(
    await findGeoTargetProblem({ ...none, geoTargetingType: "PINCODE", targetPincodes: ["400050", "999999"] }),
    "One or more selected pincodes are unavailable"
  )
})

test("pickers show the everyday name next to the district", async () => {
  const { cityLabel } = await import("@/lib/city-names")
  assert.equal(cityLabel("IN", "UP", "Gautam Buddha Nagar"), "Gautam Buddha Nagar (Noida, Greater Noida)")
  assert.equal(cityLabel("IN", "UP", "Lucknow"), "Lucknow")
})
