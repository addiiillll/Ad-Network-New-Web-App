import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const search = searchParams.get('search') || '';
    const ids = searchParams.get('ids')?.split(',').filter(Boolean) || [];

    const skip = (page - 1) * limit;

    const where = ids.length
      ? { id: { in: ids }, isActive: true }
      : search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { code: { contains: search, mode: 'insensitive' as const } }
        ],
        isActive: true
      } : { isActive: true };

    const [countries, total] = await Promise.all([
      prisma.country.findMany({
        where,
        select: {
          id: true,
          name: true,
          code: true,
          code3: true,
          latitude: true,
          longitude: true
        },
        orderBy: { name: 'asc' },
        skip,
        take: limit
      }),
      prisma.country.count({ where })
    ]);

    return NextResponse.json({
      countries,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch countries' },
      { status: 500 }
    );
  }
}
