import { API_BASE } from './constants';
import { Surah, SurahData, Reciter } from '@/types';

export async function fetchSurahs(): Promise<Surah[]> {
  const res = await fetch(`${API_BASE}/surah`);
  if (!res.ok) throw new Error('فشل في قائمة السور');
  const json = await res.json();
  return json.data;
}

export async function fetchSurahWithText(surah: number): Promise<SurahData> {
  const res = await fetch(`${API_BASE}/surah/${surah}/quran-uthmani`);
  if (!res.ok) throw new Error('فشل في تحميل السورة');
  const json = await res.json();
  return json.data;
}

/**
 * Fetch Quran text from quran.com V4 API — a more reliable source.
 * Uses the `text_uthmani` field which matches the standard Quran text.
 * This is the PRIMARY data source and matches the ayah count used by
 * EveryAyah timing files.
 */
export async function fetchSurahWithTextFromQuranCom(surah: number): Promise<{
  verses: { numberInSurah: number; text: string }[];
  ayahCount: number;
}> {
  const res = await fetch(
    `https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=${surah}`
  );
  if (!res.ok) throw new Error('فشل في تحميل نص السورة');
  const json = await res.json();

  const verses = json.verses.map((v: { verse_key: string; text_uthmani: string; id: number }) => {
    const numberInSurah = parseInt(v.verse_key.split(':')[1], 10);
    return {
      numberInSurah,
      text: v.text_uthmani,
    };
  });

  return {
    verses,
    ayahCount: verses.length,
  };
}

export async function fetchReciters(): Promise<Reciter[]> {
  const res = await fetch('/api/reciters');
  if (!res.ok) throw new Error('فشل في قائمة القراء');
  const json = await res.json();
  const rawReciters = json.reciters || [];

  const result: Reciter[] = [];
  for (const reciter of rawReciters) {
    if (reciter.moshaf && Array.isArray(reciter.moshaf)) {
      for (const moshaf of reciter.moshaf) {
        if (moshaf.server && moshaf.surah_list) {
          result.push({
            id: reciter.id,
            name: reciter.name,
            server: moshaf.server,
            surahList: moshaf.surah_list,
          });
          break;
        }
      }
    }
  }
  return result;
}

export function buildAudioUrl(reciterServer: string, surah: number): string {
  const padded = String(surah).padStart(3, '0');
  return `${reciterServer}${padded}.mp3`;
}
