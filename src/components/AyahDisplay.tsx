'use client';

import { usePlayerStore } from '@/store/playerStore';
import { useAyahSync } from '@/hooks/useAyahSync';
import AyahText from './AyahText';

interface AyahDisplayProps {
  surahData: {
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
  } | null;
}

export default function AyahDisplay({ surahData }: AyahDisplayProps) {
  const { setAyah, play } = usePlayerStore();
  const { activeAyah, activeWord, getAyahStartTime } = useAyahSync({ surahData: surahData ? {
    number: surahData.number,
    ayahs: surahData.ayahs,
  } : null });

  const handleAyahClick = (ayahNumber: number) => setAyah(ayahNumber);

  const handleAyahDoubleClick = (ayahNumber: number) => {
    const startTime = getAyahStartTime(ayahNumber);
    // Seek to ayah start and play
    const audio = document.querySelector('audio[preload]') as HTMLAudioElement;
    if (audio) {
      audio.currentTime = startTime;
    }
    setAyah(ayahNumber);
    play();
  };

  if (!surahData) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-gray-400 dark:text-slate-500">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <p className="text-lg">اختر سورة للبدء</p>
          <p className="text-sm mt-2">اختر سورة من القائمة لعرضها</p>
        </div>
      </div>
    );
  }

  // Check if this surah has Bismillah (all except Al-Fatiha and At-Tawbah)
  const hasBismillah = surahData.number !== 1 && surahData.number !== 9;

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth">
      {/* Surah header */}
      <div className="text-center mb-8 pb-6 border-b border-gray-200 dark:border-slate-700">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          {surahData.name}
        </h1>
        <div className="flex items-center justify-center gap-4 text-sm text-gray-400 dark:text-slate-500">
          <span>{surahData.numberOfAyahs} آية</span>
          <span>•</span>
          <span>{surahData.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}</span>
        </div>

        {/* Bismillah */}
        {hasBismillah && (
          <div className="mt-4 text-2xl text-gray-600 dark:text-gray-400 uthmani-text">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </div>
        )}
      </div>

      {/* Ayahs */}
      <div className="max-w-3xl mx-auto text-center">
        <div className="leading-loose">
          {surahData.ayahs.map((ayah) => (
            <AyahText
              key={ayah.numberInSurah}
              ayah={ayah}
              isActive={ayah.numberInSurah === activeAyah}
              activeWordIndex={ayah.numberInSurah === activeAyah ? activeWord : null}
              onClick={() => handleAyahClick(ayah.numberInSurah)}
              onDoubleClick={() => handleAyahDoubleClick(ayah.numberInSurah)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
