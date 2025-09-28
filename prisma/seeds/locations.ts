import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const countries = [
  { name: 'India', code: 'IN', code3: 'IND', latitude: 20.5937, longitude: 78.9629 },
  { name: 'United States', code: 'US', code3: 'USA', latitude: 39.8283, longitude: -98.5795 },
  { name: 'United Kingdom', code: 'GB', code3: 'GBR', latitude: 55.3781, longitude: -3.4360 },
  { name: 'Canada', code: 'CA', code3: 'CAN', latitude: 56.1304, longitude: -106.3468 },
  { name: 'Australia', code: 'AU', code3: 'AUS', latitude: -25.2744, longitude: 133.7751 }
];

const states = [
  // India
  { name: 'Maharashtra', code: 'MH', countryCode: 'IN', latitude: 19.7515, longitude: 75.7139 },
  { name: 'Delhi', code: 'DL', countryCode: 'IN', latitude: 28.7041, longitude: 77.1025 },
  { name: 'Karnataka', code: 'KA', countryCode: 'IN', latitude: 15.3173, longitude: 75.7139 },
  { name: 'Tamil Nadu', code: 'TN', countryCode: 'IN', latitude: 11.1271, longitude: 78.6569 },
  { name: 'Gujarat', code: 'GJ', countryCode: 'IN', latitude: 22.2587, longitude: 71.1924 },
  
  // USA
  { name: 'California', code: 'CA', countryCode: 'US', latitude: 36.7783, longitude: -119.4179 },
  { name: 'New York', code: 'NY', countryCode: 'US', latitude: 42.1657, longitude: -74.9481 },
  { name: 'Texas', code: 'TX', countryCode: 'US', latitude: 31.9686, longitude: -99.9018 },
  { name: 'Florida', code: 'FL', countryCode: 'US', latitude: 27.7663, longitude: -81.6868 },
  
  // UK
  { name: 'England', code: 'ENG', countryCode: 'GB', latitude: 52.3555, longitude: -1.1743 },
  { name: 'Scotland', code: 'SCT', countryCode: 'GB', latitude: 56.4907, longitude: -4.2026 },
  { name: 'Wales', code: 'WLS', countryCode: 'GB', latitude: 52.1307, longitude: -3.7837 }
];

const cities = [
  // Maharashtra, India
  { name: 'Mumbai', stateCode: 'MH', countryCode: 'IN', latitude: 19.0760, longitude: 72.8777, pincode: '400001' },
  { name: 'Pune', stateCode: 'MH', countryCode: 'IN', latitude: 18.5204, longitude: 73.8567, pincode: '411001' },
  { name: 'Nagpur', stateCode: 'MH', countryCode: 'IN', latitude: 21.1458, longitude: 79.0882, pincode: '440001' },
  
  // Delhi, India
  { name: 'New Delhi', stateCode: 'DL', countryCode: 'IN', latitude: 28.6139, longitude: 77.2090, pincode: '110001' },
  { name: 'Dwarka', stateCode: 'DL', countryCode: 'IN', latitude: 28.5921, longitude: 77.0460, pincode: '110075' },
  
  // Karnataka, India
  { name: 'Bangalore', stateCode: 'KA', countryCode: 'IN', latitude: 12.9716, longitude: 77.5946, pincode: '560001' },
  { name: 'Mysore', stateCode: 'KA', countryCode: 'IN', latitude: 12.2958, longitude: 76.6394, pincode: '570001' },
  
  // California, USA
  { name: 'Los Angeles', stateCode: 'CA', countryCode: 'US', latitude: 34.0522, longitude: -118.2437, pincode: '90001' },
  { name: 'San Francisco', stateCode: 'CA', countryCode: 'US', latitude: 37.7749, longitude: -122.4194, pincode: '94102' },
  { name: 'San Diego', stateCode: 'CA', countryCode: 'US', latitude: 32.7157, longitude: -117.1611, pincode: '92101' },
  
  // New York, USA
  { name: 'New York City', stateCode: 'NY', countryCode: 'US', latitude: 40.7128, longitude: -74.0060, pincode: '10001' },
  { name: 'Buffalo', stateCode: 'NY', countryCode: 'US', latitude: 42.8864, longitude: -78.8784, pincode: '14201' },
  
  // England, UK
  { name: 'London', stateCode: 'ENG', countryCode: 'GB', latitude: 51.5074, longitude: -0.1278, pincode: 'SW1A' },
  { name: 'Manchester', stateCode: 'ENG', countryCode: 'GB', latitude: 53.4808, longitude: -2.2426, pincode: 'M1' },
  { name: 'Birmingham', stateCode: 'ENG', countryCode: 'GB', latitude: 52.4862, longitude: -1.8904, pincode: 'B1' }
];

export async function seedLocations() {
  console.log('🌍 Seeding locations...');

  // Seed countries
  console.log('📍 Seeding countries...');
  const createdCountries = await Promise.all(
    countries.map(country =>
      prisma.country.upsert({
        where: { code: country.code },
        update: {
          location: { type: 'Point', coordinates: [country.longitude, country.latitude] }
        },
        create: {
          ...country,
          location: { type: 'Point', coordinates: [country.longitude, country.latitude] }
        }
      })
    )
  );
  console.log(`✅ Created ${createdCountries.length} countries`);

  // Seed states
  console.log('🏛️ Seeding states...');
  const createdStates = await Promise.all(
    states.map(async state => {
      const country = createdCountries.find(c => c.code === state.countryCode);
      if (!country) return null;
      
      return prisma.state.upsert({
        where: { countryId_code: { countryId: country.id, code: state.code } },
        update: {
          location: { type: 'Point', coordinates: [state.longitude, state.latitude] }
        },
        create: {
          name: state.name,
          code: state.code,
          latitude: state.latitude,
          longitude: state.longitude,
          location: { type: 'Point', coordinates: [state.longitude, state.latitude] },
          countryId: country.id
        }
      });
    })
  );
  const validStates = createdStates.filter(Boolean);
  console.log(`✅ Created ${validStates.length} states`);

  // Seed cities
  console.log('🏙️ Seeding cities...');
  const createdCities = await Promise.all(
    cities.map(async city => {
      const state = validStates.find(s => s?.code === city.stateCode);
      if (!state) return null;
      
      return prisma.city.create({
        data: {
          name: city.name,
          latitude: city.latitude,
          longitude: city.longitude,
          location: { type: 'Point', coordinates: [city.longitude, city.latitude] },
          pincode: city.pincode,
          stateId: state.id
        }
      });
    })
  );
  const validCities = createdCities.filter(Boolean);
  console.log(`✅ Created ${validCities.length} cities`);

  console.log('🎉 Location seeding completed!');
}

if (require.main === module) {
  seedLocations()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
}