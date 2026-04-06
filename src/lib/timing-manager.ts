import type { Reciter, Ayah } from '@/types';
import { findEveryAyahTimingId } from './reciter-edition-map';
import { generateEstimatedTimings } from './audio-timings';
import { API_BASE_V2 } from './constants';

/**
 * Canonical ayah counts per surah — used to validate timing files.
 * EveryAyah's timing files have N-1 boundaries and 1 surah-end marker for N ayahs
 * (i.e., N lines total for N ayahs when using end-of-ayah interpretation,
 * or N+1 lines for N ayahs in boundary-point format).
 * Surahs 58 and 107 are known to have mismatched timing files.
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

/**
 * Fetch ayah timings from EveryAyah's timing file endpoint.
 *
 * EveryAyah provides ZIP files with per-reciter, per-surah timing data:
 *   https://everyayah.com/data/timings_files/{timingId}.zip
 *
 * Each ZIP contains text files named by surah (001.txt – 114.txt).
 * Each line is a cumulative millisecond timestamp — the END of that ayah's recitation.
 *
 * Format: For N ayahs, the file has N lines (end-of-ayah timestamps):
 *   line[0] = end of ayah 1
 *   line[1] = end of ayah 2
 *   ...
 *   line[N-1] = end of ayah N (= last recited ayah)
 *
 * Returns: Array of { start, end } in seconds, exactly N entries for N ayahs.
 */
export async function fetchEveryAyahTimings(
  surahNumber: number,
  timingId: string,
  expectedAyahCount: number
): Promise<Array<{ start: number; end: number }> | null> {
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

    // Validate: timing file must have the expected number of ayah entries
    // Some timing files use N+1 format (N ayahs + 1 surah-end marker)
    const isNPlus1Format = lines.length === expectedAyahCount + 1;
    const isExactFormat = lines.length === expectedAyahCount;

    if (!isNPlus1Format && !isExactFormat) {
      console.warn(
        `[Timing] Surah ${surahNumber} timing lines (${lines.length}) != expected ayah count (${expectedAyahCount}) — skipping EveryAyah timings`
      );
      return null;
    }

    // Use only the first N entries (discard surah-end marker if present)
    const ayahTimings = isNPlus1Format ? lines.slice(0, -1) : lines;

    // Convert cumulative ms timestamps to [start, end] intervals in seconds
    // Each line marks the END of that ayah's recitation
    const timings: Array<{ start: number; end: number }> = [];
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

/**
 * Fallback: try Al-Quran Cloud V2 API for segment data.
 * This API may be unreliable (frequently returns 500).
 * If it returns, timings are scaled to match the actual surah duration.
 */
async function fetchAlQuranCloudTimings(
  surahNumber: number,
  expectedAyahCount: number,
  surahDuration: number
): Promise<Array<{ start: number; end: number }> | null> {
  try {
    const res = await fetch(
      `${API_BASE_V2}/surah/${surahNumber}/ar.abdulbasitmurattal/editions/quran-uthmani`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const segments = json.data?.[0]?.audioSegments?.segments;
    if (!segments || segments.length !== expectedAyahCount) return null;

    let timings = segments.map((seg: { timestamp: number; duration: number }) => ({
      start: seg.timestamp,
      end: seg.timestamp + seg.duration,
    }));

    // Scale to match the actual surah duration if different
    const lastEnd = timings[timings.length - 1].end;
    if (surahDuration > 0 && lastEnd > 0 && Math.abs(lastEnd - surahDuration) > 2) {
      const scale = surahDuration / lastEnd;
      timings = timings.map((t: { start: number; end: number }) => ({
        start: t.start * scale,
        end: t.end * scale,
      }));
    }

    return timings;
  } catch {
    return null;
  }
}

/**
 * 3-tier timing system for ayah-level audio sync:
 *
 * ┌─ Tier 1 ─┐ EveryAyah per-reciter timing file (exact ms, 27 reciters)
 * ┌─ Tier 2 ─┐ Al-Quran Cloud V2 segment data (scaled proxy)
 * ┌─ Tier 3 ─┐ Text-length proportional estimation (always works)
 *
 * Returns array of { start, end } in seconds, exactly matching the ayah count.
 */
export async function fetchAyahTimings(
  surahNumber: number,
  ayahs: Pick<Ayah, 'text'>[],
  reciter: Reciter | null,
  surahDuration: number
): Promise<Array<{ start: number; end: number }>> {
  const expectedCount = ayahs.length;

  // Tier 1: EveryAyah per-reciter exact timing files
  if (reciter) {
    const timingId = findEveryAyahTimingId({ server: reciter.server, name: reciter.name });
    if (timingId) {
      const timings = await fetchEveryAyahTimings(surahNumber, timingId, expectedCount);
      if (timings && timings.length === expectedCount) {
        return timings;
      }
    }
  }

  // Tier 2: Al-Quran Cloud segment data (proxy, scaled to actual duration)
  if (surahDuration > 0) {
    const timings = await fetchAlQuranCloudTimings(surahNumber, expectedCount, surahDuration);
    if (timings && timings.length === expectedCount) {
      return timings;
    }
  }

  // Tier 3: Text-length proportional estimation
  return generateEstimatedTimings(ayahs, surahDuration || 600);
}
