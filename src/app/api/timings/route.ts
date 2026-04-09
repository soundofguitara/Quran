import { NextRequest, NextResponse } from 'next/server';

/**
 * Proxy for Quran.com V4 chapter_recitations API.
 * Returns verse-level timing data (timestamp_from / timestamp_to in ms)
 * for a given reciter and chapter.
 *
 * Query params:
 *   reciterId — Quran.com reciter ID (1–12)
 *   chapter   — Surah number (1–114)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const reciterId = searchParams.get('reciterId');
  const chapter = searchParams.get('chapter');

  if (!reciterId || !chapter) {
    return NextResponse.json(
      { error: 'reciterId and chapter are required' },
      { status: 400 }
    );
  }

  try {
    const url = `https://api.quran.com/api/v4/chapter_recitations/${reciterId}/${chapter}?segments=true`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 86400 }, // cache for 24h on server
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Quran.com API returned ${res.status}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch timing data' },
      { status: 502 }
    );
  }
}
