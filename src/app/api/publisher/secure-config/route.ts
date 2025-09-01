import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const apiKey = searchParams.get('apiKey');

    if (!apiKey) {
      return NextResponse.json({ error: 'API key required' }, { status: 400 });
    }

    // Find publisher by API key
    const publisher = await prisma.publisherProfile.findUnique({
      where: { apiKey },
      include: {
        adSpaces: {
          where: { status: 'ACTIVE' },
          select: {
            id: true,
            name: true,
            format: true,
            width: true,
            height: true,
            position: true
          }
        }
      }
    });

    if (!publisher) {
      return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
    }

    // Return secure configuration
    return NextResponse.json({
      success: true,
      config: {
        apiUrl: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        adSpaces: publisher.adSpaces,
        refreshInterval: 30000,
        debug: process.env.NODE_ENV === 'development'
      }
    });

  } catch (error) {
    console.error('Secure config error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}