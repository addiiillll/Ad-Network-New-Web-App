import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const response = NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  
  // Add CORS headers
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
  
  try {
    const { searchParams } = new URL(request.url);
    const apiKey = searchParams.get('apiKey');

    if (!apiKey) {
      const errorResponse = NextResponse.json({ error: 'API key required' }, { status: 400 });
      errorResponse.headers.set('Access-Control-Allow-Origin', '*');
      return errorResponse;
    }

    const publisher = await prisma.publisherProfile.findUnique({
      where: { apiKey },
      include: {
        adSpaces: {
          where: { isActive: true },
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
      const errorResponse = NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
      errorResponse.headers.set('Access-Control-Allow-Origin', '*');
      return errorResponse;
    }

    const successResponse = NextResponse.json({
      success: true,
      config: {
        apiUrl: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        adSpaces: publisher.adSpaces,
        refreshInterval: 30000,
        debug: process.env.NODE_ENV === 'development'
      }
    });
    
    successResponse.headers.set('Access-Control-Allow-Origin', '*');
    return successResponse;

  } catch (error) {
    console.error('Secure config error:', error);
    const errorResponse = NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    errorResponse.headers.set('Access-Control-Allow-Origin', '*');
    return errorResponse;
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}