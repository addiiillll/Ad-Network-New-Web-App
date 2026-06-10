import 'dotenv/config';
import { createReadStream, existsSync } from 'fs';
import path from 'path';
import readline from 'readline';
import { prisma } from '../../src/lib/prisma';

type CountrySeed = {
  name: string;
  code: string;
  code3: string;
  latitude: number;
  longitude: number;
};

type StateSeed = {
  name: string;
  code: string;
  countryCode: string;
  latitude: number;
  longitude: number;
};

type CitySeed = {
  name: string;
  stateCode: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  pincode?: string;
};

type PincodeCsvRow = {
  CircleName: string;
  RegionName: string;
  DivisionName: string;
  OfficeName: string;
  Pincode: string;
  OfficeType: string;
  Delivery: string;
  District: string;
  StateName: string;
  Latitude: string;
  Longitude: string;
};

type ParsedPostalCode = {
  circleName: string;
  regionName: string;
  divisionName: string;
  officeName: string;
  pincode: string;
  officeType: string;
  delivery: string;
  district: string;
  stateName: string;
  latitude: number | null;
  longitude: number | null;
};

type Aggregate = {
  latitudeTotal: number;
  longitudeTotal: number;
  count: number;
  firstPincode?: string;
};

const countries: CountrySeed[] = [
  { name: 'India', code: 'IN', code3: 'IND', latitude: 20.5937, longitude: 78.9629 },
  { name: 'United States', code: 'US', code3: 'USA', latitude: 39.8283, longitude: -98.5795 },
  { name: 'United Kingdom', code: 'GB', code3: 'GBR', latitude: 55.3781, longitude: -3.436 },
  { name: 'Canada', code: 'CA', code3: 'CAN', latitude: 56.1304, longitude: -106.3468 },
  { name: 'Australia', code: 'AU', code3: 'AUS', latitude: -25.2744, longitude: 133.7751 },
];

const sampleStates: StateSeed[] = [
  { name: 'California', code: 'CA', countryCode: 'US', latitude: 36.7783, longitude: -119.4179 },
  { name: 'New York', code: 'NY', countryCode: 'US', latitude: 42.1657, longitude: -74.9481 },
  { name: 'Texas', code: 'TX', countryCode: 'US', latitude: 31.9686, longitude: -99.9018 },
  { name: 'Florida', code: 'FL', countryCode: 'US', latitude: 27.7663, longitude: -81.6868 },
  { name: 'England', code: 'ENG', countryCode: 'GB', latitude: 52.3555, longitude: -1.1743 },
  { name: 'Scotland', code: 'SCT', countryCode: 'GB', latitude: 56.4907, longitude: -4.2026 },
  { name: 'Wales', code: 'WLS', countryCode: 'GB', latitude: 52.1307, longitude: -3.7837 },
];

const sampleCities: CitySeed[] = [
  { name: 'Los Angeles', stateCode: 'CA', countryCode: 'US', latitude: 34.0522, longitude: -118.2437, pincode: '90001' },
  { name: 'San Francisco', stateCode: 'CA', countryCode: 'US', latitude: 37.7749, longitude: -122.4194, pincode: '94102' },
  { name: 'San Diego', stateCode: 'CA', countryCode: 'US', latitude: 32.7157, longitude: -117.1611, pincode: '92101' },
  { name: 'New York City', stateCode: 'NY', countryCode: 'US', latitude: 40.7128, longitude: -74.006, pincode: '10001' },
  { name: 'Buffalo', stateCode: 'NY', countryCode: 'US', latitude: 42.8864, longitude: -78.8784, pincode: '14201' },
  { name: 'London', stateCode: 'ENG', countryCode: 'GB', latitude: 51.5074, longitude: -0.1278, pincode: 'SW1A' },
  { name: 'Manchester', stateCode: 'ENG', countryCode: 'GB', latitude: 53.4808, longitude: -2.2426, pincode: 'M1' },
  { name: 'Birmingham', stateCode: 'ENG', countryCode: 'GB', latitude: 52.4862, longitude: -1.8904, pincode: 'B1' },
];

const indiaStateCodes: Record<string, string> = {
  'ANDAMAN AND NICOBAR ISLANDS': 'AN',
  'ANDHRA PRADESH': 'AP',
  'ARUNACHAL PRADESH': 'AR',
  ASSAM: 'AS',
  BIHAR: 'BR',
  CHANDIGARH: 'CH',
  CHHATTISGARH: 'CG',
  DELHI: 'DL',
  GOA: 'GA',
  GUJARAT: 'GJ',
  HARYANA: 'HR',
  'HIMACHAL PRADESH': 'HP',
  'JAMMU AND KASHMIR': 'JK',
  JHARKHAND: 'JH',
  KARNATAKA: 'KA',
  KERALA: 'KL',
  LADAKH: 'LA',
  LAKSHADWEEP: 'LD',
  'MADHYA PRADESH': 'MP',
  MAHARASHTRA: 'MH',
  MANIPUR: 'MN',
  MEGHALAYA: 'ML',
  MIZORAM: 'MZ',
  NAGALAND: 'NL',
  ODISHA: 'OD',
  PUDUCHERRY: 'PY',
  PUNJAB: 'PB',
  RAJASTHAN: 'RJ',
  SIKKIM: 'SK',
  'TAMIL NADU': 'TN',
  TELANGANA: 'TS',
  'THE DADRA AND NAGAR HAVELI AND DAMAN AND DIU': 'DH',
  TRIPURA: 'TR',
  'UTTAR PRADESH': 'UP',
  UTTARAKHAND: 'UK',
  'WEST BENGAL': 'WB',
};

const pincodeCsvPath = path.resolve(process.cwd(), 'pincode.csv');

function toTitleCase(value: string) {
  return value
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function normalizeCsvValue(value: string) {
  return value.trim();
}

function parseCoordinate(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function addAggregate(aggregate: Aggregate, latitude: number | null, longitude: number | null, pincode: string) {
  if (latitude === null || longitude === null) return;

  aggregate.latitudeTotal += latitude;
  aggregate.longitudeTotal += longitude;
  aggregate.count += 1;
  aggregate.firstPincode ||= pincode;
}

function averageCoordinate(aggregate: Aggregate, fallback: { latitude: number; longitude: number }) {
  if (!aggregate.count) return fallback;

  return {
    latitude: aggregate.latitudeTotal / aggregate.count,
    longitude: aggregate.longitudeTotal / aggregate.count,
  };
}

function parseCsvLine(line: string) {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const nextChar = line[index + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
      continue;
    }

    current += char;
  }

  values.push(current);
  return values.map(normalizeCsvValue);
}

async function loadPincodeRows() {
  if (!existsSync(pincodeCsvPath)) {
    console.warn(`pincode.csv not found at ${pincodeCsvPath}; skipping India pincode import.`);
    return [] as ParsedPostalCode[];
  }

  const rows: ParsedPostalCode[] = [];
  const reader = readline.createInterface({
    input: createReadStream(pincodeCsvPath),
    crlfDelay: Infinity,
  });

  let headers: string[] | null = null;

  for await (const line of reader) {
    if (!line.trim()) continue;

    if (!headers) {
      headers = parseCsvLine(line);
      continue;
    }

    const values = parseCsvLine(line);
    const row = Object.fromEntries(headers.map((header, index) => [header, values[index] || ''])) as PincodeCsvRow;
    const stateName = row.StateName.toUpperCase();

    if (!stateName || !indiaStateCodes[stateName] || !row.Pincode || !row.OfficeName || !row.District) {
      continue;
    }

    rows.push({
      circleName: row.CircleName,
      regionName: row.RegionName,
      divisionName: row.DivisionName,
      officeName: row.OfficeName,
      pincode: row.Pincode,
      officeType: row.OfficeType,
      delivery: row.Delivery,
      district: toTitleCase(row.District),
      stateName,
      latitude: parseCoordinate(row.Latitude),
      longitude: parseCoordinate(row.Longitude),
    });
  }

  return rows;
}

async function createManyInBatches<T>(label: string, rows: T[], create: (batch: T[]) => Promise<unknown>, batchSize = 1000) {
  let created = 0;

  for (let index = 0; index < rows.length; index += batchSize) {
    const batch = rows.slice(index, index + batchSize);
    await create(batch);
    created += batch.length;

    if (created % 25000 < batchSize || created === rows.length) {
      console.log(`  ${label}: processed ${created}/${rows.length}`);
    }
  }
}

export async function seedLocations() {
  console.log('Seeding locations...');

  const postalRows = await loadPincodeRows();
  const indiaStateAggregates = new Map<string, Aggregate>();
  const districtAggregates = new Map<string, Aggregate>();

  for (const row of postalRows) {
    const stateAggregate = indiaStateAggregates.get(row.stateName) || { latitudeTotal: 0, longitudeTotal: 0, count: 0 };
    addAggregate(stateAggregate, row.latitude, row.longitude, row.pincode);
    indiaStateAggregates.set(row.stateName, stateAggregate);

    const districtKey = `${row.stateName}:${row.district}`;
    const districtAggregate = districtAggregates.get(districtKey) || { latitudeTotal: 0, longitudeTotal: 0, count: 0 };
    addAggregate(districtAggregate, row.latitude, row.longitude, row.pincode);
    districtAggregates.set(districtKey, districtAggregate);
  }

  console.log('Seeding countries...');
  const createdCountries = await Promise.all(
    countries.map((country) =>
      prisma.country.upsert({
        where: { code: country.code },
        update: {
          name: country.name,
          code3: country.code3,
          latitude: country.latitude,
          longitude: country.longitude,
          location: { type: 'Point', coordinates: [country.longitude, country.latitude] },
          isActive: true,
        },
        create: {
          ...country,
          location: { type: 'Point', coordinates: [country.longitude, country.latitude] },
        },
      })
    )
  );
  console.log(`Created/updated ${createdCountries.length} countries`);

  const countryByCode = new Map(createdCountries.map((country) => [country.code, country]));
  const india = countryByCode.get('IN');

  if (!india) {
    throw new Error('India country seed failed.');
  }

  const indiaStates: StateSeed[] = Object.entries(indiaStateCodes).map(([stateName, code]) => {
    const coordinate = averageCoordinate(indiaStateAggregates.get(stateName) || { latitudeTotal: 0, longitudeTotal: 0, count: 0 }, {
      latitude: countries[0].latitude,
      longitude: countries[0].longitude,
    });

    return {
      name: toTitleCase(stateName),
      code,
      countryCode: 'IN',
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
    };
  });

  console.log('Seeding states...');
  const stateSeeds = [...indiaStates, ...sampleStates];
  const createdStates = await Promise.all(
    stateSeeds.map(async (state) => {
      const country = countryByCode.get(state.countryCode);
      if (!country) return null;

      return prisma.state.upsert({
        where: { countryId_code: { countryId: country.id, code: state.code } },
        update: {
          name: state.name,
          latitude: state.latitude,
          longitude: state.longitude,
          location: { type: 'Point', coordinates: [state.longitude, state.latitude] },
          isActive: true,
        },
        create: {
          name: state.name,
          code: state.code,
          latitude: state.latitude,
          longitude: state.longitude,
          location: { type: 'Point', coordinates: [state.longitude, state.latitude] },
          countryId: country.id,
        },
      });
    })
  );
  const validStates = createdStates.filter((state): state is NonNullable<typeof state> => Boolean(state));
  console.log(`Created/updated ${validStates.length} states`);

  const stateByCountryAndCode = new Map(validStates.map((state) => [`${state.countryId}:${state.code}`, state]));
  const indiaStateByName = new Map(
    validStates
      .filter((state) => state.countryId === india.id)
      .map((state) => [state.name.toUpperCase(), state])
  );

  console.log('Seeding cities...');
  const indiaDistrictCities: CitySeed[] = Array.from(districtAggregates.entries()).map(([key, aggregate]) => {
    const [stateName, district] = key.split(':');
    const coordinate = averageCoordinate(aggregate, {
      latitude: countries[0].latitude,
      longitude: countries[0].longitude,
    });

    return {
      name: district,
      stateCode: indiaStateCodes[stateName],
      countryCode: 'IN',
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
      pincode: aggregate.firstPincode,
    };
  });
  const citySeeds = [...indiaDistrictCities, ...sampleCities];
  const createdCities = await Promise.all(
    citySeeds.map(async (city) => {
      const country = countryByCode.get(city.countryCode);
      if (!country) return null;

      const state = stateByCountryAndCode.get(`${country.id}:${city.stateCode}`);
      if (!state) return null;

      const existingCity = await prisma.city.findFirst({
        where: {
          stateId: state.id,
          name: city.name,
        },
      });

      const data = {
        latitude: city.latitude,
        longitude: city.longitude,
        location: { type: 'Point', coordinates: [city.longitude, city.latitude] },
        pincode: city.pincode,
        isActive: true,
      };

      if (existingCity) {
        return prisma.city.update({
          where: { id: existingCity.id },
          data,
        });
      }

      return prisma.city.create({
        data: {
          name: city.name,
          stateId: state.id,
          ...data,
        },
      });
    })
  );
  const validCities = createdCities.filter((city): city is NonNullable<typeof city> => Boolean(city));
  console.log(`Created/updated ${validCities.length} cities`);

  if (postalRows.length) {
    console.log(`Seeding ${postalRows.length} India postal code records...`);

    const cityByStateAndName = new Map(validCities.map((city) => [`${city.stateId}:${city.name.toUpperCase()}`, city]));
    const postalCodeData = postalRows
      .map((row) => {
        const state = indiaStateByName.get(toTitleCase(row.stateName).toUpperCase());
        if (!state) return null;

        const city = cityByStateAndName.get(`${state.id}:${row.district.toUpperCase()}`);

        return {
          stateId: state.id,
          cityId: city?.id,
          pincode: row.pincode,
          officeName: row.officeName,
          officeType: row.officeType || null,
          delivery: row.delivery || null,
          district: row.district,
          circleName: row.circleName || null,
          regionName: row.regionName || null,
          divisionName: row.divisionName || null,
          latitude: row.latitude,
          longitude: row.longitude,
          location: row.latitude !== null && row.longitude !== null
            ? { type: 'Point', coordinates: [row.longitude, row.latitude] }
            : undefined,
        };
      })
      .filter((row): row is NonNullable<typeof row> => Boolean(row));

    await createManyInBatches('postal codes', postalCodeData, (batch) =>
      prisma.postalCode.createMany({
        data: batch,
        skipDuplicates: true,
      })
    );
  }

  console.log('Location seeding completed.');
}

if (require.main === module) {
  seedLocations()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
}
