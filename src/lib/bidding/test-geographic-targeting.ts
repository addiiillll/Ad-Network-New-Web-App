import { GeographicMatcher } from './geographic-matcher'

// Test script for geographic targeting
async function testGeographicTargeting() {
  console.log('🧪 Testing Geographic Targeting...')
  
  const matcher = GeographicMatcher.getInstance()
  
  // Test cases
  const testCases = [
    {
      name: 'Global Campaign',
      campaign: {
        geoTargetingType: 'GLOBAL',
        targetCountries: [],
        targetStates: [],
        targetCities: [],
        targetPincodes: []
      },
      context: {
        countryId: 'any-country',
        stateId: 'any-state',
        cityIds: ['any-city']
      },
      expectedMatch: true
    },
    {
      name: 'Country-level targeting - Match',
      campaign: {
        geoTargetingType: 'COUNTRY',
        targetCountries: ['country-1', 'country-2'],
        targetStates: [],
        targetCities: [],
        targetPincodes: []
      },
      context: {
        countryId: 'country-1'
      },
      expectedMatch: true
    },
    {
      name: 'Country-level targeting - No Match',
      campaign: {
        geoTargetingType: 'COUNTRY',
        targetCountries: ['country-1', 'country-2'],
        targetStates: [],
        targetCities: [],
        targetPincodes: []
      },
      context: {
        countryId: 'country-3'
      },
      expectedMatch: false
    },
    {
      name: 'Pincode-level targeting - Match',
      campaign: {
        geoTargetingType: 'PINCODE',
        targetCountries: [],
        targetStates: [],
        targetCities: [],
        targetPincodes: ['400001', '110001', '560001']
      },
      context: {
        pincode: '400001'
      },
      expectedMatch: true
    },
    {
      name: 'Pincode-level targeting - No Match',
      campaign: {
        geoTargetingType: 'PINCODE',
        targetCountries: [],
        targetStates: [],
        targetCities: [],
        targetPincodes: ['400001', '110001', '560001']
      },
      context: {
        pincode: '600001'
      },
      expectedMatch: false
    }
  ]
  
  for (const testCase of testCases) {
    console.log(`\n🔍 Testing: ${testCase.name}`)
    
    try {
      const result = await matcher.matchCampaignToLocation(testCase.campaign, testCase.context)
      
      console.log(`   Result: ${result.matches ? '✅ Match' : '❌ No Match'}`)
      console.log(`   Score: ${result.score}`)
      console.log(`   Reason: ${result.reason || 'N/A'}`)
      
      if (result.matches === testCase.expectedMatch) {
        console.log(`   ✅ Test PASSED`)
      } else {
        console.log(`   ❌ Test FAILED - Expected ${testCase.expectedMatch}, got ${result.matches}`)
      }
    } catch (error) {
      console.log(`   💥 Test ERROR:`, error)
    }
  }
  
  console.log('\n🎉 Geographic targeting tests completed!')
}

// Export for use in other files
export { testGeographicTargeting }

// Run if called directly
if (require.main === module) {
  testGeographicTargeting()
    .catch(console.error)
    .finally(() => process.exit(0))
}