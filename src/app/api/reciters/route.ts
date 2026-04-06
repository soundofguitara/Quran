import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const res = await fetch('https://www.mp3quran.net/api/v3/reciters?language=ar');
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'فشل في جلب القراء' }, { status: 500 });
  }
}
