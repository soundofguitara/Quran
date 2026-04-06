import { useEffect, useRef, useState, useCallback } from 'react';
import { usePlayerStore } from '@/store/playerStore';
import { fetchAyahTimings } from '@/lib/timing-manager';

interface UseAyahSyncOptions {
  surahData: {
    number: number;
    ayahs: { numberInSurah: number; text: string }[];
  } | null;
}

export function useAyahSync({ surahData }: UseAyahSyncOptions) {
  const [activeAyah, setActiveAyah] = useState(1);
  const { currentTime, duration, isPlaying, currentReciter } = usePlayerStore();
  const timingsRef = useRef<Array<{ start: number; end: number }> | null>(null);
  const activeRef = useRef<number>(1);
  const fetchingRef = useRef(false);

  // Fetch timing data when surah or reciter changes
  useEffect(() => {
    if (!surahData || !currentReciter) {
      timingsRef.current = null;
      setActiveAyah(1);
      activeRef.current = 1;
      fetchingRef.current = false;
      return;
    }

    // Reset state
    setActiveAyah(1);
    activeRef.current = 1;
    fetchingRef.current = false;

    // If we already have audio duration, fetch real timings now
    if (duration > 0) {
      const dur = duration;
      const reciter = currentReciter;
      const surah = surahData;
      const ayahs = surahData.ayahs;
      const num = surahData.number;

      fetchingRef.current = true;
      fetchAyahTimings(num, ayahs, reciter, dur)
        .then((newTimings) => {
          if (newTimings.length > 0) {
            timingsRef.current = newTimings;
          }
        })
        .finally(() => {
          fetchingRef.current = false;
        });
    }
  }, [surahData, currentReciter]);

  // Attempt timing fetch when audio first loads (duration becomes known)
  useEffect(() => {
    if (!surahData || !currentReciter || duration <= 0 || fetchingRef.current) return;
    if (timingsRef.current && timingsRef.current.length === surahData.ayahs.length) return;

    fetchingRef.current = true;
    fetchAyahTimings(surahData.number, surahData.ayahs, currentReciter, duration)
      .then((newTimings) => {
        if (newTimings.length > 0) {
          timingsRef.current = newTimings;
        }
      })
      .finally(() => {
        fetchingRef.current = false;
      });
  }, [surahData, currentReciter, duration]);

  // Map current time to active ayah — depends ONLY on currentTime, surahData
  useEffect(() => {
    if (!surahData || !timingsRef.current || surahData.ayahs.length === 0) return;

    const timings = timingsRef.current;
    const lastEnd = timings[timings.length - 1].end;

    if (currentTime >= lastEnd) {
      setActiveAyah(surahData.ayahs.length);
      activeRef.current = surahData.ayahs.length;
      return;
    }

    // Binary search
    let left = 0;
    let right = timings.length - 1;
    let found = 0;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (timings[mid].start <= currentTime) {
        found = mid;
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    const newAyah = found + 1; // 1-indexed
    if (newAyah !== activeRef.current && newAyah <= surahData.ayahs.length) {
      activeRef.current = newAyah;
      setActiveAyah(newAyah);
    }
  }, [currentTime, surahData]);

  // Auto-scroll to active ayah during playback
  useEffect(() => {
    if (!isPlaying) return;
    const element = document.getElementById(`ayah-${activeAyah}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeAyah, isPlaying]);

  // Get the start time for a specific ayah number (for double-click to play)
  const getAyahStartTime = useCallback((ayahNumber: number): number => {
    if (!timingsRef.current || timingsRef.current.length === 0) return 0;
    const idx = ayahNumber - 1;
    if (idx < 0 || idx >= timingsRef.current.length) return 0;
    return Math.max(timingsRef.current[idx].start, 0);
  }, []);

  return { activeAyah, setActiveAyah, getAyahStartTime };
}
