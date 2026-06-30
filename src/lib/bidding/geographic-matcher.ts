import { prisma } from "@/lib/prisma"

export interface GeographicContext {
  countryId?: string
  stateId?: string
  cityId?: string
  pincode?: string
  ipAddress?: string
  userAgent?: string
}

export interface CampaignGeoTargeting {
  geoTargetingType: string
  targetCountries: string[]
  targetStates: string[]
  targetCities: string[]
  targetPincodes: string[]
}

export class GeographicMatcher {
  private static instance: GeographicMatcher
  private static readonly MAX_LOCATION_CACHE = 1000
  private locationCache: Map<string, any> = new Map()

  // Insert into the location cache with a simple size bound. Entries are
  // immutable geo lookups (city -> state/pincode), so plain FIFO eviction of the
  // oldest entry once full keeps this singleton cache from growing unbounded.
  private cacheLocation(key: string, value: any) {
    if (this.locationCache.size >= GeographicMatcher.MAX_LOCATION_CACHE) {
      const oldest = this.locationCache.keys().next().value
      if (oldest !== undefined) this.locationCache.delete(oldest)
    }
    this.locationCache.set(key, value)
  }

  static getInstance(): GeographicMatcher {
    if (!GeographicMatcher.instance) {
      GeographicMatcher.instance = new GeographicMatcher()
    }
    return GeographicMatcher.instance
  }

  async matchCampaignToLocation(
    campaign: CampaignGeoTargeting,
    context: GeographicContext
  ): Promise<{ matches: boolean; score: number; reason?: string }> {
    try {
      // Global targeting always matches
      if (campaign.geoTargetingType === 'GLOBAL') {
        return { matches: true, score: 0.5 } // Lower score for global targeting
      }

      // If no geographic context provided, try to resolve from IP
      if (!context.countryId && !context.stateId && !context.cityId && context.ipAddress) {
        const resolvedLocation = await this.resolveLocationFromIP(context.ipAddress)
        if (resolvedLocation) {
          context = { ...context, ...resolvedLocation }
        }
      }

      // Country-level targeting
      if (campaign.geoTargetingType === 'COUNTRY') {
        if (!context.countryId) {
          return { matches: false, score: 0, reason: 'No country information available' }
        }
        
        const matches = campaign.targetCountries.includes(context.countryId)
        return { 
          matches, 
          score: matches ? 0.8 : 0,
          reason: matches ? 'Country match' : 'Country not in target list'
        }
      }

      // State-level targeting
      if (campaign.geoTargetingType === 'STATE') {
        if (!context.stateId) {
          // Try to get state from city if available
          if (context.cityId) {
            const city = await this.getCityDetails(context.cityId)
            if (city?.stateId) {
              context.stateId = city.stateId
            }
          }
        }

        if (!context.stateId) {
          return { matches: false, score: 0, reason: 'No state information available' }
        }

        const matches = campaign.targetStates.includes(context.stateId)
        return { 
          matches, 
          score: matches ? 0.9 : 0,
          reason: matches ? 'State match' : 'State not in target list'
        }
      }

      // City-level targeting
      if (campaign.geoTargetingType === 'CITY') {
        if (!context.cityId) {
          return { matches: false, score: 0, reason: 'No city information available' }
        }

        const matches = campaign.targetCities.includes(context.cityId)
        return { 
          matches, 
          score: matches ? 0.95 : 0,
          reason: matches ? 'City match' : 'City not in target list'
        }
      }

      // Pincode-level targeting
      if (campaign.geoTargetingType === 'PINCODE') {
        if (!context.pincode) {
          // Try to get pincode from city if available
          if (context.cityId) {
            const city = await this.getCityDetails(context.cityId)
            if (city?.pincode) {
              context.pincode = city.pincode
            }
          }
        }

        if (!context.pincode) {
          return { matches: false, score: 0, reason: 'No pincode information available' }
        }

        const matches = campaign.targetPincodes.includes(context.pincode)
        return { 
          matches, 
          score: matches ? 1.0 : 0,
          reason: matches ? 'Pincode exact match' : 'Pincode not in target list'
        }
      }

      return { matches: false, score: 0, reason: 'Unknown targeting type' }
    } catch (error) {
      console.error('Geographic matching error:', error)
      return { matches: false, score: 0, reason: 'Geographic matching error' }
    }
  }

  private async resolveLocationFromIP(ipAddress: string): Promise<Partial<GeographicContext> | null> {
    try {
      // Optional local-testing aid: when MOCK_GEO=1 is set, resolve every IP to a
      // default India location (first state -> first city). This is OFF by default
      // (even in development) because it makes STATE/CITY/PINCODE campaigns appear
      // to match when they never would in production. Set MOCK_GEO=1 explicitly to
      // opt in.
      if (process.env.MOCK_GEO === '1') {
        // Return a default location for testing
        const defaultCountry = await prisma.country.findFirst({
          where: { code: 'IN' }, // India as default
          include: {
            states: {
              take: 1,
              include: {
                cities: { take: 1 }
              }
            }
          }
        })

        if (defaultCountry?.states[0]?.cities[0]) {
          return {
            countryId: defaultCountry.id,
            stateId: defaultCountry.states[0].id,
            cityId: defaultCountry.states[0].cities[0].id,
            pincode: defaultCountry.states[0].cities[0].pincode || undefined
          }
        }
      }

      // Check cache first
      const cacheKey = `ip:${ipAddress}`
      if (this.locationCache.has(cacheKey)) {
        return this.locationCache.get(cacheKey)
      }

      // In production, you would integrate with a GeoIP service like:
      // - MaxMind GeoIP2
      // - IP2Location
      // - ipapi.co
      // - ipgeolocation.io
      
      // For now, return null to indicate no resolution
      return null
    } catch (error) {
      console.error('IP location resolution error:', error)
      return null
    }
  }

  private async getCityDetails(cityId: string): Promise<{ stateId: string; pincode?: string } | null> {
    try {
      const cacheKey = `city:${cityId}`
      if (this.locationCache.has(cacheKey)) {
        return this.locationCache.get(cacheKey)
      }

      const city = await prisma.city.findUnique({
        where: { id: cityId },
        select: {
          stateId: true,
          pincode: true
        }
      })

      if (city) {
        this.cacheLocation(cacheKey, city)
      }

      return city ? {
        stateId: city.stateId,
        pincode: city.pincode || undefined
      } : null
    } catch (error) {
      console.error('City details fetch error:', error)
      return null
    }
  }

  // Helper method to get location hierarchy
  async getLocationHierarchy(cityId?: string, stateId?: string, countryId?: string): Promise<{
    country?: { id: string; name: string; code: string }
    state?: { id: string; name: string; code: string }
    city?: { id: string; name: string; pincode?: string }
  }> {
    try {
      const result: any = {}

      if (cityId) {
        const city = await prisma.city.findUnique({
          where: { id: cityId },
          include: {
            state: {
              include: {
                country: true
              }
            }
          }
        })

        if (city) {
          result.city = {
            id: city.id,
            name: city.name,
            pincode: city.pincode
          }
          result.state = {
            id: city.state.id,
            name: city.state.name,
            code: city.state.code
          }
          result.country = {
            id: city.state.country.id,
            name: city.state.country.name,
            code: city.state.country.code
          }
        }
      } else if (stateId) {
        const state = await prisma.state.findUnique({
          where: { id: stateId },
          include: {
            country: true
          }
        })

        if (state) {
          result.state = {
            id: state.id,
            name: state.name,
            code: state.code
          }
          result.country = {
            id: state.country.id,
            name: state.country.name,
            code: state.country.code
          }
        }
      } else if (countryId) {
        const country = await prisma.country.findUnique({
          where: { id: countryId }
        })

        if (country) {
          result.country = {
            id: country.id,
            name: country.name,
            code: country.code
          }
        }
      }

      return result
    } catch (error) {
      console.error('Location hierarchy fetch error:', error)
      return {}
    }
  }
}