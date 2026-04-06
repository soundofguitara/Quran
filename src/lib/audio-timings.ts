import { SurahData } from '@/types';

import type { Ayah } from '@/types';

// Generate approximate timing data based on ayah text length ratios
export function generateEstimatedTimings<T extends Pick<Ayah, 'text'>>(ayahs: T[], totalDuration: number): Array<{ start: number; end: number }> {
  // Calculate total text weight (character length) for all ayahs
  const weights = ayahs.map((ayah) => {
    // Arabic characters, not counting tashkeel
    const cleanText = ayah.text.replace(/[\u064B-\u065F\u0670]/g, '');
    return Math.max(cleanText.length, 1);
  });

  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const timings: Array<{ start: number; end: number }> = [];

  // Minimum 0.5 seconds per ayah
  const minAyahDuration = 0.5;
  const availableTime = totalDuration - (minAyahDuration * weights.length);

  let currentTime = 0;

  for (let i = 0; i < weights.length; i++) {
    const proportion = weights[i] / totalWeight;
    const ayahDuration = Math.max(minAyahDuration, availableTime * proportion);

    timings.push({
      start: Math.round(currentTime * 100) / 100,
      end: Math.round((currentTime + ayahDuration) * 100) / 100,
    });

    currentTime += ayahDuration;
  }

  return timings;
}
