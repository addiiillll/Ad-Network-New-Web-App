import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const search = searchParams.get('search') || '';
    const countryId = searchParams.get('countryId');
    const ids = searchParams.get('ids')?.split(',').filter(Boolean) || [];

    const skip = (page - 1) * limit;

    const where: any = { isActive: true };

    if (ids.length) {
      where.id = { in: ids };
    }
    
    if (countryId && !ids.length) {
      where.countryId = countryId;
    }
    
    if (search && !ids.length) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' as const } },
        { code: { contains: search, mode: 'insensitive' as const } }
      ];
    }

    const [states, total] = await Promise.all([
      prisma.state.findMany({
        where,
        select: {
          id: true,
          name: true,
          code: true,
          latitude: true,
          longitude: true,
          country: {
            select: {
              id: true,
              name: true,
              code: true
            }
          }
        },
        orderBy: { name: 'asc' },
        skip,
        take: limit
      }),
      prisma.state.count({ where })
    ]);

    return NextResponse.json({
      states,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch states' },
      { status: 500 }
    );
  }
}
