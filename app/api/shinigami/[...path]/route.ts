import { NextRequest, NextResponse } from 'next/server';
import { safeFetchShinigami } from '@/lib/ratelimit';

const SHINIGAMI_BASE = 'https://www.sankavollerei.web.id/comic/shinigami';

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const subPath = params.path ? params.path.join('/') : '';
    const { search } = new URL(request.url);
    const targetUrl = `${SHINIGAMI_BASE}/${subPath}${search}`;

    const data = await safeFetchShinigami<any>(targetUrl);

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Internal Server Error fetching from Shinigami API' },
      { status: 500 }
    );
  }
}
