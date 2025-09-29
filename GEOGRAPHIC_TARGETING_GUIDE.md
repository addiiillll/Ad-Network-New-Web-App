# Geographic Targeting System

## Overview

The Ad Network platform now supports sophisticated geographic targeting that allows advertisers to target their campaigns at specific geographic levels - from global reach to pincode-level precision.

## Features

### 1. Multi-Level Geographic Targeting

- **Global**: Target all locations worldwide
- **Country**: Target specific countries
- **State/Province**: Target specific states or provinces
- **City**: Target specific cities
- **Pincode/ZIP**: Target specific postal codes

### 2. Database-Driven Location Data

The system uses a hierarchical location database with:
- Countries (with ISO codes)
- States/Provinces
- Cities
- Pincodes/ZIP codes

### 3. Intelligent Bidding Engine Integration

The bidding engine now considers geographic targeting when:
- Matching campaigns to ad requests
- Calculating targeting scores
- Determining bid winners

## Implementation Details

### Database Schema

```sql
-- Countries table
Country {
  id: ObjectId
  name: String
  code: String (ISO 3166-1 alpha-2)
  code3: String (ISO 3166-1 alpha-3)
  latitude: Float
  longitude: Float
  location: GeoJSON Point
}

-- States table
State {
  id: ObjectId
  countryId: ObjectId
  name: String
  code: String
  latitude: Float
  longitude: Float
  location: GeoJSON Point
}

-- Cities table
City {
  id: ObjectId
  stateId: ObjectId
  name: String
  latitude: Float
  longitude: Float
  location: GeoJSON Point
  pincode: String?
}

-- Campaign geographic targeting fields
Campaign {
  // ... existing fields
  geoTargetingType: String // GLOBAL, COUNTRY, STATE, CITY, PINCODE
  targetCountries: String[] // Country IDs
  targetStates: String[] // State IDs
  targetCities: String[] // City IDs
  targetPincodes: String[] // Pincode strings
}
```

### API Endpoints

#### Location APIs

```typescript
// Get countries
GET /api/locations/countries
Query params: page, limit, search

// Get states by country
GET /api/locations/states?countryId={id}
Query params: page, limit, search, countryId

// Get cities by state
GET /api/locations/cities?stateId={id}
Query params: page, limit, search, stateId, countryId
```

#### Enhanced Ad Request API

```typescript
POST /api/ads/request
{
  // ... existing fields
  countryId?: string
  stateId?: string
  cityId?: string
  pincode?: string
}
```

### Campaign Creation

The campaign creation flow now includes a geographic targeting step:

1. **Basic Info**: Campaign name, description, ad format
2. **Budget & Pricing**: Budget, pricing model, bid amount
3. **Targeting**: Legacy regions/categories + Geographic targeting
4. **Schedule**: Start/end dates
5. **Review**: Summary with geographic targeting info

### Geographic Targeting Component

```typescript
<GeographicTargeting
  value={{
    geoTargetingType: 'CITY',
    targetCountries: [],
    targetStates: [],
    targetCities: ['city-1', 'city-2'],
    targetPincodes: []
  }}
  onChange={handleGeographicTargetingChange}
/>
```

## Bidding Engine Integration

### Geographic Matching Process

1. **Context Resolution**: Extract geographic context from ad request
2. **IP Geolocation**: Resolve location from IP address if context missing
3. **Campaign Matching**: Match campaign targeting to request context
4. **Scoring**: Calculate geographic targeting score (0.0 - 1.0)
5. **Bid Ranking**: Include geographic score in final bid ranking

### Scoring Algorithm

```typescript
// Geographic targeting scores
Global: 0.5 (lower priority)
Country: 0.8
State: 0.9
City: 0.95
Pincode: 1.0 (highest precision)

// Final bid score calculation
finalScore = (
  bidAmount * 0.35 +
  targetingMatch * 0.25 +
  performanceScore * 0.2 +
  budgetAvailable * 0.1 +
  geoTargetingScore * 0.1
)
```

## Usage Examples

### 1. Global Campaign

```typescript
const campaign = {
  geoTargetingType: 'GLOBAL',
  targetCountries: [],
  targetStates: [],
  targetCities: [],
  targetPincodes: []
}
// Matches all locations with score 0.5
```

### 2. Country-Specific Campaign

```typescript
const campaign = {
  geoTargetingType: 'COUNTRY',
  targetCountries: ['india-id', 'usa-id'],
  targetStates: [],
  targetCities: [],
  targetPincodes: []
}
// Matches only requests from India or USA with score 0.8
```

### 3. City-Level Campaign

```typescript
const campaign = {
  geoTargetingType: 'CITY',
  targetCountries: [],
  targetStates: [],
  targetCities: ['mumbai-id', 'delhi-id', 'bangalore-id'],
  targetPincodes: []
}
// Matches only requests from specified cities with score 0.95
```

### 4. Pincode-Precision Campaign

```typescript
const campaign = {
  geoTargetingType: 'PINCODE',
  targetCountries: [],
  targetStates: [],
  targetCities: [],
  targetPincodes: ['400001', '110001', '560001']
}
// Matches only requests from specified pincodes with score 1.0
```

## Testing

### Geographic Targeting Test

```bash
# Run geographic targeting tests
npm run test:geo-targeting

# Or run the test script directly
npx ts-node src/lib/bidding/test-geographic-targeting.ts
```

### Manual Testing

1. Create campaigns with different geographic targeting levels
2. Make ad requests with various geographic contexts
3. Verify that only matching campaigns win bids
4. Check bid scores reflect geographic precision

## Performance Considerations

### Caching

- Location data is cached in memory for fast lookups
- IP geolocation results are cached to reduce API calls
- Campaign geographic data is pre-processed during bid evaluation

### Database Optimization

- GeoJSON indexes for spatial queries
- Compound indexes on location hierarchies
- Efficient pagination for location APIs

### Scalability

- Location data can be pre-loaded into Redis for high-traffic scenarios
- Geographic matching can be parallelized for multiple campaigns
- IP geolocation can use CDN-based services for global coverage

## Future Enhancements

### 1. Radius-Based Targeting

Target users within a specific radius of a location:

```typescript
{
  geoTargetingType: 'RADIUS',
  centerLat: 19.0760,
  centerLng: 72.8777,
  radiusKm: 10
}
```

### 2. Polygon-Based Targeting

Target users within custom geographic boundaries:

```typescript
{
  geoTargetingType: 'POLYGON',
  coordinates: [[lat1, lng1], [lat2, lng2], ...]
}
```

### 3. Time-Zone Targeting

Target users based on their local time zone:

```typescript
{
  geoTargetingType: 'TIMEZONE',
  targetTimezones: ['Asia/Kolkata', 'America/New_York']
}
```

### 4. Weather-Based Targeting

Target users based on current weather conditions:

```typescript
{
  geoTargetingType: 'WEATHER',
  weatherConditions: ['sunny', 'rainy'],
  temperatureRange: [20, 35]
}
```

## Migration Guide

### For Existing Campaigns

1. All existing campaigns will default to `geoTargetingType: 'GLOBAL'`
2. Legacy `targetRegions` field is still supported for backward compatibility
3. New campaigns should use the geographic targeting system

### For Publishers

1. Publishers can optionally provide geographic context in ad requests
2. If no context is provided, IP geolocation will be attempted
3. Better geographic context leads to more relevant ads and higher revenue

### For Advertisers

1. Update campaign creation to include geographic targeting
2. More precise targeting leads to better performance and ROI
3. Monitor geographic performance in campaign analytics

## Support

For questions or issues with geographic targeting:

1. Check the test scripts for examples
2. Review the API documentation
3. Contact the development team for advanced use cases