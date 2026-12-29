import { cityRowNames } from "@/lib/city-names"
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
  // More than one when a city covers several rows, e.g. Mumbai and Mumbai Suburban
  cityIds?: string[]
  pincode?: string
}

// Codes Vercel may send that differ from the ones in our State table
const REGION_ALIASES: Record<string, Record<string, string>> = {
  IN: { CT: "CG", OR: "OD", TG: "TS", UT: "UK", DD: "DH", DN: "DH" },
}

const MAX_CACHED_LOCATIONS = 5000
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

  const cacheKey = `${country}|${region}|${city?.toLowerCase()}|${postalCode}`
  let location = locationCache.get(cacheKey)

  if (!location) {
    try {
      location = await findLocation(country, region, city, postalCode)
    } catch (error) {
      console.error("Visitor location lookup failed:", error)
      return {}
    }
    if (locationCache.size >= MAX_CACHED_LOCATIONS) {
      locationCache.delete(locationCache.keys().next().value!)
    }
    locationCache.set(cacheKey, location)
  }

  return location
}

async function findLocation(
  country: string,
  region?: string,
  city?: string,
  postalCode?: string
): Promise<VisitorLocation> {
  const countryRow = await prisma.country.findUnique({
    where: { code: country },
    select: { id: true },
  })
  if (!countryRow) return {}

  const [stateRow, postalRows] = await Promise.all([
    region
      ? prisma.state.findUnique({
          where: { countryId_code: { countryId: countryRow.id, code: region } },
          select: { id: true },
        })
      : null,
    // Only a code from the visitor's own country counts: 400050 is Mumbai in
    // India, but other countries use six digit codes too.
    postalCode
      ? prisma.postalCode.findMany({
          where: { pincode: postalCode, state: { countryId: countryRow.id } },
          select: { stateId: true, cityId: true },
          distinct: ["cityId"],
        })
      : [],
  ])

  const location: VisitorLocation = {
    countryId: countryRow.id,
    pincode: postalRows.length ? postalCode : undefined,
  }
  if (!region || !stateRow) return location

  const cityRows = city
    ? await prisma.city.findMany({
        where: {
          stateId: stateRow.id,
          OR: cityRowNames(country, region, city).map((name) => ({
            name: { equals: name, mode: "insensitive" as const },
          })),
        },
        select: { id: true },
      })
    : []

  // The pincode finds the district even when the city name is one we don't know
  const districtIds = postalRows.flatMap((row) =>
    row.stateId === stateRow.id && row.cityId ? [row.cityId] : []
  )

  return {
    ...location,
    stateId: stateRow.id,
    cityIds: [...new Set([...cityRows.map((row) => row.id), ...districtIds])],
  }
}

function decodeHeader(value: string | null): string | undefined {
  if (!value) return undefined
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
