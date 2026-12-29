import { prisma } from "@/lib/prisma"

export interface VisitorGeo {
  country?: string // ISO 3166-1 alpha-2, e.g. "IN"
  region?: string // ISO 3166-2 part after the country, e.g. "MH"
  city?: string
  postalCode?: string
}

export interface VisitorLocation {
  countryId?: string
  stateId?: string
  cityId?: string
  pincode?: string
}

// Codes Vercel may send that differ from the ones in our State table
const REGION_ALIASES: Record<string, Record<string, string>> = {
  IN: { CT: "CG", OR: "OD", TG: "TS", UT: "UK", DD: "DH", DN: "DH" },
}

const MAX_CACHED_LOCATIONS = 1000
const locationCache = new Map<string, VisitorLocation>()

/**
 * Where the visitor is, from the headers Vercel adds to every request. Vercel
 * overwrites these, so a visitor or website cannot set them. Missing = unknown.
 */
export function readVisitorGeo(headers: { get(name: string): string | null }): VisitorGeo {
  const country = headers.get("x-vercel-ip-country")?.toUpperCase() || undefined
  const region = headers.get("x-vercel-ip-country-region")?.toUpperCase() || undefined

  return {
    country,
    region: country && region ? REGION_ALIASES[country]?.[region] ?? region : region,
    city: decodeHeader(headers.get("x-vercel-ip-city")),
    postalCode: headers.get("x-vercel-ip-postal-code") || undefined,
  }
}

/**
 * Match the visitor's location to our Country, State and City rows. Any level
 * that has no matching row is left out, never guessed.
 */
export async function resolveVisitorLocation(
  headers: { get(name: string): string | null }
): Promise<VisitorLocation> {
  const { country, region, city, postalCode } = readVisitorGeo(headers)
  if (!country) return {}

  const cacheKey = `${country}|${region}|${city?.toLowerCase()}`
  let location = locationCache.get(cacheKey)

  if (!location) {
    try {
      location = await findLocation(country, region, city)
    } catch (error) {
      console.error("Visitor location lookup failed:", error)
      return {}
    }
    if (locationCache.size >= MAX_CACHED_LOCATIONS) {
      locationCache.delete(locationCache.keys().next().value!)
    }
    locationCache.set(cacheKey, location)
  }

  return { ...location, pincode: postalCode }
}

async function findLocation(country: string, region?: string, city?: string): Promise<VisitorLocation> {
  const countryRow = await prisma.country.findUnique({
    where: { code: country },
    select: { id: true },
  })
  if (!countryRow) return {}
  if (!region) return { countryId: countryRow.id }

  const stateRow = await prisma.state.findUnique({
    where: { countryId_code: { countryId: countryRow.id, code: region } },
    select: { id: true },
  })
  if (!stateRow) return { countryId: countryRow.id }

  const cityRow = city
    ? await prisma.city.findFirst({
        where: { stateId: stateRow.id, name: { equals: city, mode: "insensitive" } },
        select: { id: true },
      })
    : null

  return { countryId: countryRow.id, stateId: stateRow.id, cityId: cityRow?.id }
}

function decodeHeader(value: string | null): string | undefined {
  if (!value) return undefined
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
