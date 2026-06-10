import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const search = searchParams.get('search') || '';
    const pincode = searchParams.get('pincode') || '';
    const stateId = searchParams.get('stateId');
    const cityId = searchParams.get('cityId');

    const skip = (page - 1) * limit;
    const where: any = { isActive: true };

    if (stateId) {
      where.stateId = stateId;
    }

    if (cityId) {
      where.cityId = cityId;
    }

    if (pincode) {
      where.pincode = pincode;
    } else if (search) {
      where.OR = [
        { pincode: { contains: search, mode: 'insensitive' as const } },
        { officeName: { contains: search, mode: 'insensitive' as const } },
        { district: { contains: search, mode: 'insensitive' as const } },
      ];
    }

    const [postalCodes, total] = await Promise.all([
      prisma.postalCode.findMany({
        where,
        select: {
          id: true,
          pincode: true,
          officeName: true,
          officeType: true,
          delivery: true,
          district: true,
          latitude: true,
          longitude: true,
          state: {
            select: {
              id: true,
              name: true,
              code: true,
              country: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
            },
          },
          city: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: [{ pincode: 'asc' }, { officeName: 'asc' }],
        skip,
        take: limit,
      }),
      prisma.postalCode.count({ where }),
    ]);

    return NextResponse.json({
      postalCodes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch pincodes' },
      { status: 500 }
    );
  }
}
