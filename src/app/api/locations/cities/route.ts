import { NextRequest, NextResponse } from 'next/server';
import { cityLabel } from '@/lib/city-names';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const search = searchParams.get('search') || '';
    const stateId = searchParams.get('stateId');
    const countryId = searchParams.get('countryId');
    const ids = searchParams.get('ids')?.split(',').filter(Boolean) || [];

    const skip = (page - 1) * limit;

    const where: any = { isActive: true };
    
    if (ids.length) {
      where.id = { in: ids };
    } else if (stateId) {
      where.stateId = stateId;
    } else if (countryId) {
      where.state = { countryId };
    }
    
    if (search && !ids.length) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' as const } },
        { pincode: { contains: search, mode: 'insensitive' as const } }
      ];
    }

    const [cities, total] = await Promise.all([
      prisma.city.findMany({
        where,
        select: {
          id: true,
          name: true,
          latitude: true,
          longitude: true,
          pincode: true,
          state: {
            select: {
              id: true,
              name: true,
              code: true,
              country: {
                select: {
                  id: true,
                  name: true,
                  code: true
                }
              }
            }
          }
        },
        orderBy: { name: 'asc' },
        skip,
        take: limit
      }),
      prisma.city.count({ where })
    ]);

    return NextResponse.json({
      cities: cities.map((city) => ({
        ...city,
        label: cityLabel(city.state.country.code, city.state.code, city.name)
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch cities' },
      { status: 500 }
    );
  }
}
