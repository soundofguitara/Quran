'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { usePlayerStore } from '@/store/playerStore';
import { useAudio } from '@/hooks/useAudio';
import { fetchSurahs, fetchReciters, fetchSurahWithText } from '@/lib/api';
import type { Surah, Reciter } from '@/types';
import SurahSelector from '@/components/SurahSelector';
import ReciterSelector from '@/components/ReciterSelector';
import AyahDisplay from '@/components/AyahDisplay';
import AudioPlayer from '@/components/AudioPlayer';
import DarkModeToggle from '@/components/DarkModeToggle';

interface SurahDisplayData {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
  ayahs: Array<{
    number: number;
    numberInSurah: number;
    text: string;
  }>;
}

export default function Home() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [reciters, setReciters] = useState<Reciter[]>([]);
  const [surahData, setSurahData] = useState<SurahDisplayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState<'surahs' | 'reciters' | null>(null);

  const { currentSurah, currentReciter, setSurah, setLoading: setStoreLoading, updateTime, isPlaying } = usePlayerStore();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { seek } = useAudio(audioRef as React.RefObject<HTMLAudioElement | null>);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [surahsData, recitersData] = await Promise.allSettled([
          fetchSurahs(),
          fetchReciters(),
        ]);
        if (surahsData.status === 'fulfilled') setSurahs(surahsData.value);
        if (recitersData.status === 'fulfilled') setReciters(recitersData.value);
      } catch (e) {
        console.error('Failed to load data:', e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Handle surah selection
  const handleSelectSurah = useCallback(async (surahNumber: number) => {
    setSurah(surahNumber);
    setStoreLoading(true);
    setSurahData(null);
    setSidebarOpen(null);

    try {
      const data = await fetchSurahWithText(surahNumber);
      setSurahData({
        number: data.number,
        name: data.name,
        englishName: data.englishName,
        englishNameTranslation: data.englishNameTranslation,
        numberOfAyahs: data.numberOfAyahs,
        revelationType: data.revelationType,
        ayahs: data.ayahs,
      });
    } catch (e) {
      console.error('Failed to load surah:', e);
    } finally {
      setStoreLoading(false);
    }
  }, [setSurah, setStoreLoading]);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      updateTime(audio.currentTime || 0, audio.duration || 0);
    };
    const handleDurationChange = () => {
      updateTime(audio.currentTime || 0, audio.duration || 0);
    };
    const handleEnded = () => {
      usePlayerStore.getState().pause();
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [audioRef, updateTime]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hidden audio element */}
      <audio ref={audioRef as React.RefObject<HTMLAudioElement | null>} preload="auto" style={{ display: 'none' }} />

      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur border-b border-gray-200 dark:border-slate-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile menu buttons */}
            <button
              onClick={() => setSidebarOpen(sidebarOpen === 'surahs' ? null : 'surahs')}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold leading-none">القرآن الكريم</h1>
                <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">استمع واقرأ</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentReciter && (
              <button
                onClick={() => setSidebarOpen(sidebarOpen === 'reciters' ? null : 'reciters')}
                className="text-sm text-gray-500 dark:text-slate-400 hover:text-emerald-600 transition lg:hidden px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-slate-700"
              >
                {currentReciter.name}
              </button>
            )}
            <DarkModeToggle />
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex gap-4 p-3 overflow-hidden relative">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-30 md:hidden"
            onClick={() => setSidebarOpen(null)}
          />
        )}

        {/* Surah selector - right panel */}
        <div className={`w-72 flex-shrink-0 z-40 fixed md:relative top-[61px] md:top-0 right-0 md:right-auto h-[calc(100vh-61px)] md:h-full transition-transform ${
          sidebarOpen === 'surahs' ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
        }`}>
          {loading ? (
            <div className="h-full bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center">
              <svg className="w-8 h-8 animate-spin text-gray-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          ) : (
            <SurahSelector surahs={surahs} onSelect={handleSelectSurah} />
          )}
        </div>

        {/* Center - Quran text */}
        <div className="flex-1 flex flex-col min-w-0 max-h-[calc(100vh-140px)] mb-20">
          <AyahDisplay surahData={surahData} />
        </div>

        {/* Reciter selector - left panel */}
        <div className={`w-64 flex-shrink-0 z-40 fixed md:relative top-[61px] md:top-0 left-0 md:left-auto h-[calc(100vh-61px)] md:h-full transition-transform ${
          sidebarOpen === 'reciters' ? '-translate-x-0' : 'translate-x-full md:translate-x-0'
        }`}>
          <ReciterSelector reciters={reciters} />
        </div>
      </div>

      {/* Audio player - fixed bottom */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-slate-800 shadow-2xl shadow-gray-900/10 dark:shadow-black/30">
        <AudioPlayer />
      </div>
    </div>
  );
}
