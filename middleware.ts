import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkRateLimit, getClientIdentifier } from '@/lib/ratelimit';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static assets, favicon, icons, and next internal files
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/logo') ||
    pathname.startsWith('/flag') ||
    pathname.startsWith('/icons') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml'
  ) {
    return NextResponse.next();
  }

  // Rate limiting applies to API routes & dynamic page queries
  const identifier = getClientIdentifier(request);
  const result = checkRateLimit(identifier);

  if (!result.allowed) {
    // If request is an API route, return JSON 429
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        {
          error: 'Rate Limit Exceeded',
          message: result.message,
          warningCount: result.warningCount,
          isBanned: result.isBanned,
          limit: result.limit,
          remaining: result.remaining,
          resetTime: result.resetTime,
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': String(result.limit),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(result.resetTime),
            'X-RateLimit-Warnings': String(result.warningCount),
            'X-RateLimit-Banned': String(result.isBanned),
            'Retry-After': String(Math.ceil((result.resetTime - Date.now()) / 1000)),
          },
        }
      );
    }

    // If it's a page request, we can still pass headers or redirect if banned
    const response = NextResponse.next();
    response.headers.set('X-RateLimit-Limit', String(result.limit));
    response.headers.set('X-RateLimit-Remaining', '0');
    response.headers.set('X-RateLimit-Warnings', String(result.warningCount));
    response.headers.set('X-RateLimit-Banned', String(result.isBanned));
    return response;
  }

  const response = NextResponse.next();
  response.headers.set('X-RateLimit-Limit', String(result.limit));
  response.headers.set('X-RateLimit-Remaining', String(result.remaining));
  response.headers.set('X-RateLimit-Warnings', String(result.warningCount));
  response.headers.set('X-RateLimit-Banned', 'false');
  return response;
}

export const config = {
  matcher: ['/api/:path*', '/((?!_next/static|_next/image|favicon.ico).*)'],
};
