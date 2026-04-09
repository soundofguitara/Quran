import { useEffect, useRef, useState, useCallback } from 'react';
import { usePlayerStore } from '@/store/playerStore';
import { fetchAyahTimings, clearTimingCache } from '@/lib/timing-manager';
import { findQuranComReciterId } from '@/lib/reciter-edition-map';
import type { AyahTimingWithWords } from '@/types';

interface UseAyahSyncOptions {
  surahData: {
    number: number;
    ayahs: { numberInSurah: number; text: string }[];
  } | null;
}

export function useAyahSync({ surahData }: UseAyahSyncOptions) {
  const [activeAyah, setActiveAyah] = useState(1);
  const [activeWord, setActiveWord] = useState<number | null>(null);
  const {
    currentTime, duration, isPlaying, currentReciter,
    setQuranComAudioUrl, setActiveWord: setStoreActiveWord,
  } = usePlayerStore();

  const timingsRef = useRef<AyahTimingWithWords[] | null>(null);
  const activeAyahRef = useRef<number>(1);
  const activeWordRef = useRef<number | null>(null);
  const fetchingRef = useRef(false);

  // Track what data the timings were fetched for
  const timingKeyRef = useRef<string>('');

  // For Quran.com reciters, key does NOT depend on duration (timing data is absolute ms)
  // For other reciters, key depends on duration (for estimation)
  function buildTimingKey(
    surahNum: number,
    reciterServer: string | undefined,
    isQuranCom: boolean,
    dur: number
  ) {
    return `${surahNum}::${reciterServer ?? ''}::${isQuranCom ? 'qcom' : Math.floor(dur)}`;
  }

  // Clear cache when reciter changes so fresh data is fetched
  useEffect(() => {
    clearTimingCache();
    timingsRef.current = null;
    timingKeyRef.current = '';
    setQuranComAudioUrl(null);
  }, [currentReciter, setQuranComAudioUrl]);

  // Fetch timing data when surah, reciter, or duration changes
  useEffect(() => {
    if (!surahData || !currentReciter) {
      timingsRef.current = null;
      timingKeyRef.current = '';
      setActiveAyah(1);
      activeAyahRef.current = 1;
      setActiveWord(null);
      activeWordRef.current = null;
      fetchingRef.current = false;
      return;
    }

    const isQuranComReciter = !!findQuranComReciterId({
      server: currentReciter.server,
      name: currentReciter.name,
    });

    // For non-Quran.com reciters, we need duration for Tier 2/3 estimation
    if (!isQuranComReciter && duration <= 0) return;

    const key = buildTimingKey(surahData.number, currentReciter.server, isQuranComReciter, duration);

    // Already fetched for this exact combination
    if (timingKeyRef.current === key && timingsRef.current) return;

    // Already fetching
    if (fetchingRef.current) return;

    // Reset state
    setActiveAyah(1);
    activeAyahRef.current = 1;
    setActiveWord(null);
    activeWordRef.current = null;
    fetchingRef.current = true;

    const surahNum = surahData.number;
    const ayahs = surahData.ayahs;
    const reciter = currentReciter;
    const dur = duration;

    fetchAyahTimings(surahNum, ayahs, reciter, dur)
      .then((result) => {
        if (result.timings.length > 0) {
          timingsRef.current = result.timings;
          timingKeyRef.current = key;

          // Set the Quran.com audio URL if available
          if (result.audioUrl) {
            setQuranComAudioUrl(result.audioUrl);
          }
        }
      })
      .catch((err) => {
        console.error('[AyahSync] Failed to fetch timings:', err);
      })
      .finally(() => {
        fetchingRef.current = false;
      });
  }, [surahData, currentReciter, duration, setQuranComAudioUrl]);

  // Map current time to active ayah + word
  useEffect(() => {
    if (!surahData || !timingsRef.current || surahData.ayahs.length === 0) return;

    const timings = timingsRef.current;
    const lastEnd = timings[timings.length - 1].end;

    // After the last ayah
    if (currentTime >= lastEnd) {
      if (activeAyahRef.current !== surahData.ayahs.length) {
        activeAyahRef.current = surahData.ayahs.length;
        setActiveAyah(surahData.ayahs.length);
      }
      if (activeWordRef.current !== null) {
        activeWordRef.current = null;
        setActiveWord(null);
        setStoreActiveWord(null);
      }
      return;
    }

    // Binary search for the active ayah
    let left = 0;
    let right = timings.length - 1;
    let foundIdx = 0;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (timings[mid].start <= currentTime) {
        foundIdx = mid;
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    const newAyah = foundIdx + 1; // 1-indexed

    // Update ayah
    if (newAyah !== activeAyahRef.current && newAyah <= surahData.ayahs.length) {
      activeAyahRef.current = newAyah;
      setActiveAyah(newAyah);
    }

    // Word-level sync within the active ayah
    const ayahTiming = timings[foundIdx];
    if (ayahTiming.words && ayahTiming.words.length > 0) {
      let newWord: number | null = null;
      for (let i = ayahTiming.words.length - 1; i >= 0; i--) {
        if (currentTime >= ayahTiming.words[i].startSec) {
          newWord = ayahTiming.words[i].wordIndex;
          break;
        }
      }

      if (newWord !== activeWordRef.current) {
        activeWordRef.current = newWord;
        setActiveWord(newWord);
        setStoreActiveWord(newWord);
      }
    } else {
      if (activeWordRef.current !== null) {
        activeWordRef.current = null;
        setActiveWord(null);
        setStoreActiveWord(null);
      }
    }
  }, [currentTime, surahData, setStoreActiveWord]);

  // Auto-scroll to active ayah during playback
  useEffect(() => {
    if (!isPlaying) return;
    const element = document.getElementById(`ayah-${activeAyah}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeAyah, isPlaying]);

  // Get the start time (for double-click to play)
  const getAyahStartTime = useCallback((ayahNumber: number): number => {
    if (!timingsRef.current || timingsRef.current.length === 0) return 0;
    const idx = ayahNumber - 1;
    if (idx < 0 || idx >= timingsRef.current.length) return 0;
    return Math.max(timingsRef.current[idx].start, 0);
  }, []);

  return { activeAyah, setActiveAyah, activeWord, getAyahStartTime };
}
