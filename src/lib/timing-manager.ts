import type { Reciter, Ayah, AyahTimingWithWords, WordSegment } from '@/types';
import { findEveryAyahTimingId, findQuranComReciterId } from './reciter-edition-map';
import { generateEstimatedTimings } from './audio-timings';

/**
 * Canonical ayah counts per surah — used to validate timing files.
 */
const CANONICAL_AYAH_COUNTS: Record<number, number> = {
  1: 7, 2: 286, 3: 200, 4: 176, 5: 120, 6: 165, 7: 206, 8: 75, 9: 129,
  10: 109, 11: 123, 12: 111, 13: 43, 14: 52, 15: 99, 16: 128, 17: 111,
  18: 110, 19: 98, 20: 135, 21: 112, 22: 78, 23: 118, 24: 64, 25: 77,
  26: 227, 27: 93, 28: 88, 29: 69, 30: 60, 31: 34, 32: 30, 33: 73,
  34: 54, 35: 45, 36: 83, 37: 182, 38: 88, 39: 75, 40: 85, 41: 54,
  42: 53, 43: 89, 44: 59, 45: 37, 46: 35, 47: 38, 48: 29, 49: 18,
  50: 45, 51: 60, 52: 49, 53: 62, 54: 55, 55: 78, 56: 96, 57: 29,
  58: 22, 59: 24, 60: 13, 61: 14, 62: 11, 63: 11, 64: 18, 65: 12,
  66: 12, 67: 30, 68: 52, 69: 52, 70: 44, 71: 28, 72: 28, 73: 20,
  74: 56, 75: 40, 76: 31, 77: 50, 78: 40, 79: 46, 80: 42, 81: 29,
  82: 19, 83: 36, 84: 25, 85: 22, 86: 17, 87: 19, 88: 26, 89: 30,
  90: 20, 91: 15, 92: 21, 93: 11, 94: 8, 95: 8, 96: 19, 97: 5,
  98: 8, 99: 8, 100: 11, 101: 11, 102: 8, 103: 3, 104: 9, 105: 5,
  106: 4, 107: 7, 108: 3, 109: 6, 110: 3, 111: 5, 112: 4, 113: 5, 114: 6,
};

// ─── In-Memory Cache ─────────────────────────────────────────────────────
interface CachedTimingResult {
  timings: AyahTimingWithWords[];
  audioUrl: string | null;
}

const timingCache = new Map<string, CachedTimingResult>();

function getCacheKey(reciterIdentifier: string, surahNumber: number): string {
  return `${reciterIdentifier}::${surahNumber}`;
}

// ─── Tier 1: Quran.com V4 API with Word Segments ─────────────────────────
/**
 * Fetch ayah timings from Quran.com V4 chapter_recitations API.
 * 
 * Returns:
 * - Verse-level timestamps with word-level segments
 * - The matching audio_url from Quran.com (critical for sync accuracy)
 * 
 * The segments array format is: [word_index, start_ms, end_ms]
 * These are absolute millisecond positions within the FULL CHAPTER audio file.
 */
async function fetchQuranComChapterTimings(
  surahNumber: number,
  quranComReciterId: number,
  expectedAyahCount: number
): Promise<{ timings: AyahTimingWithWords[]; audioUrl: string } | null> {
  try {
    const res = await fetch(
      `/api/timings?reciterId=${quranComReciterId}&chapter=${surahNumber}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) return null;

    const data = await res.json();
    const audioFile = data?.audio_file;
    const timestamps = audioFile?.timestamps;
    const audioUrl = audioFile?.audio_url;

    if (!timestamps || !Array.isArray(timestamps) || !audioUrl) {
      console.warn('[Timing] Quran.com: missing timestamps or audio_url');
      return null;
    }

    // Filter and sort timestamps for this chapter
    const chapterTimestamps = timestamps
      .filter((t: { verse_key: string }) => {
        const [surah] = t.verse_key.split(':').map(Number);
        return surah === surahNumber;
      })
      .sort((a: { verse_key: string }, b: { verse_key: string }) => {
        const [, aVerse] = a.verse_key.split(':').map(Number);
        const [, bVerse] = b.verse_key.split(':').map(Number);
        return aVerse - bVerse;
      });

    if (chapterTimestamps.length === 0) return null;

    if (chapterTimestamps.length !== expectedAyahCount) {
      console.warn(
        `[Timing] Quran.com: got ${chapterTimestamps.length} timestamps, expected ${expectedAyahCount}`
      );
    }

    // Convert to AyahTimingWithWords (ms → seconds)
    const timings: AyahTimingWithWords[] = chapterTimestamps.map(
      (t: { timestamp_from: number; timestamp_to: number; segments?: number[][] }) => {
        const ayahTiming: AyahTimingWithWords = {
          start: t.timestamp_from / 1000,
          end: t.timestamp_to / 1000,
        };

        // Extract word-level segments if available
        if (t.segments && Array.isArray(t.segments)) {
          const words: WordSegment[] = [];
          for (const seg of t.segments) {
            // segment format: [word_index, start_ms, end_ms]
            // Some segments may be incomplete (just [word_index]) — skip those
            if (seg.length >= 3 && typeof seg[1] === 'number' && typeof seg[2] === 'number') {
              words.push({
                wordIndex: seg[0],
                startSec: seg[1] / 1000,
                endSec: seg[2] / 1000,
              });
            }
          }
          if (words.length > 0) {
            ayahTiming.words = words;
          }
        }

        return ayahTiming;
      }
    );

    return { timings, audioUrl };
  } catch (err) {
    console.warn('[Timing] Quran.com fetch failed:', err);
    return null;
  }
}

// ─── Tier 2: EveryAyah ZIP Timing Files ─────────────────────────────────
export async function fetchEveryAyahTimings(
  surahNumber: number,
  timingId: string,
  expectedAyahCount: number
): Promise<AyahTimingWithWords[] | null> {
  const surahPadded = String(surahNumber).padStart(3, '0');
  const zipUrl = `https://everyayah.com/data/timings_files/${timingId}.zip`;

  try {
    const zipResponse = await fetch(zipUrl);
    if (!zipResponse.ok) return null;

    const zipBlob = await zipResponse.blob();
    const { unzip } = await import('unzipit');
    const { entries } = await unzip(zipBlob);

    const surahFileName = `${surahPadded}.txt`;
    const entry = entries[surahFileName];
    if (!entry) return null;

    const rawText = await entry.text();
    const lines = rawText.trim().split(/\r?\n/).map(Number);

    const isNPlus1Format = lines.length === expectedAyahCount + 1;
    const isExactFormat = lines.length === expectedAyahCount;

    if (!isNPlus1Format && !isExactFormat) {
      console.warn(
        `[Timing] Surah ${surahNumber} timing lines (${lines.length}) != expected (${expectedAyahCount})`
      );
      return null;
    }

    const ayahTimings = isNPlus1Format ? lines.slice(0, -1) : lines;

    const timings: AyahTimingWithWords[] = [];
    for (let i = 0; i < ayahTimings.length; i++) {
      timings.push({
        start: i === 0 ? 0 : ayahTimings[i - 1] / 1000,
        end: ayahTimings[i] / 1000,
      });
    }

    return timings;
  } catch {
    return null;
  }
}

// ─── Main Entry Point ───────────────────────────────────────────────────
/**
 * 3-tier timing system for audio sync:
 *
 * ┌─ Tier 1 ─┐ Quran.com V4 API (verse + word-level ms, 12 reciters)
 *               → Also returns the correct audio_url to use
 * ┌─ Tier 2 ─┐ EveryAyah per-reciter timing ZIP (verse-level, ~26 reciters)
 * ┌─ Tier 3 ─┐ Text-length proportional estimation (always works)
 *
 * Returns: { timings, audioUrl }
 * - timings: array of AyahTimingWithWords (with optional word segments)
 * - audioUrl: Quran.com audio URL if Tier 1, null otherwise
 */
export async function fetchAyahTimings(
  surahNumber: number,
  ayahs: Pick<Ayah, 'text'>[],
  reciter: Reciter | null,
  surahDuration: number
): Promise<CachedTimingResult> {
  const expectedCount = ayahs.length;

  // ── Check cache first ──
  const reciterKey = reciter
    ? `${reciter.server}::${reciter.name ?? ''}`
    : '_none_';
  const cacheKey = getCacheKey(reciterKey, surahNumber);
  const cached = timingCache.get(cacheKey);
  if (cached && cached.timings.length === expectedCount) {
    return cached;
  }

  // ── Tier 1: Quran.com V4 API (with word segments + matching audio) ──
  if (reciter) {
    const quranComId = findQuranComReciterId({ server: reciter.server, name: reciter.name });
    if (quranComId) {
      console.log(`[Timing] Trying Quran.com V4 (reciter=${quranComId}) for surah ${surahNumber}`);
      const result = await fetchQuranComChapterTimings(surahNumber, quranComId, expectedCount);
      if (result && result.timings.length === expectedCount) {
        console.log(`[Timing] ✅ Quran.com V4 — ${result.timings.length} ayahs, audio: ${result.audioUrl}`);
        const cacheEntry: CachedTimingResult = {
          timings: result.timings,
          audioUrl: result.audioUrl,
        };
        timingCache.set(cacheKey, cacheEntry);
        return cacheEntry;
      }
    }
  }

  // ── Tier 2: EveryAyah per-reciter exact timing files ──
  if (reciter) {
    const timingId = findEveryAyahTimingId({ server: reciter.server, name: reciter.name });
    if (timingId) {
      console.log(`[Timing] Trying EveryAyah (${timingId}) for surah ${surahNumber}`);
      const timings = await fetchEveryAyahTimings(surahNumber, timingId, expectedCount);
      if (timings && timings.length === expectedCount) {
        console.log(`[Timing] ✅ EveryAyah — ${timings.length} ayahs`);
        const cacheEntry: CachedTimingResult = { timings, audioUrl: null };
        timingCache.set(cacheKey, cacheEntry);
        return cacheEntry;
      }
    }
  }

  // ── Tier 3: Text-length proportional estimation ──
  console.log(`[Timing] ⚡ Using text-length estimation for surah ${surahNumber}`);
  const estimated = generateEstimatedTimings(ayahs, surahDuration || 600);
  // Convert to AyahTimingWithWords (no word segments)
  const timings: AyahTimingWithWords[] = estimated.map(t => ({ start: t.start, end: t.end }));
  const cacheEntry: CachedTimingResult = { timings, audioUrl: null };
  timingCache.set(cacheKey, cacheEntry);
  return cacheEntry;
}

/**
 * Clear the timing cache — useful when the user changes the reciter.
 */
export function clearTimingCache(): void {
  timingCache.clear();
}
