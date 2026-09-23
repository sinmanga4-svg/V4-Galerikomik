import { NextRequest, NextResponse } from 'next/server';

const SHINIGAMI_BASE = 'https://www.sankavollerei.web.id/comic/shinigami';

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const subPath = params.path ? params.path.join('/') : '';
    const { search } = new URL(request.url);
    const targetUrl = `${SHINIGAMI_BASE}/${subPath}${search}`;

    const res = await fetch(targetUrl, {
      cache: 'no-store',
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Shinigami API responded with status ${res.status}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Internal Server Error fetching from Shinigami API' },
      { status: 500 }
    );
  }
}
