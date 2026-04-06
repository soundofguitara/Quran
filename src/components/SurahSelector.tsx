'use client';

import { useState, useMemo } from 'react';
import { usePlayerStore } from '@/store/playerStore';
import type { Surah } from '@/types';

interface SurahSelectorProps {
  surahs: Surah[];
  onSelect: (surahNumber: number) => void;
}

export default function SurahSelector({ surahs, onSelect }: SurahSelectorProps) {
  const [search, setSearch] = useState('');
  const { currentSurah } = usePlayerStore();

  const filtered = useMemo(() => {
    if (!search.trim()) return surahs;
    const q = search.trim();
    return surahs.filter((s) =>
      s.name.includes(q) ||
      s.englishName.toLowerCase().includes(q.toLowerCase()) ||
      String(s.number).includes(q)
    );
  }, [surahs, search]);

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 dark:border-slate-700">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-3">السور</h2>
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن سورة..."
            className="w-full px-4 py-2.5 pr-10 rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
            dir="rtl"
          />
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Surah list */}
      <div className="flex-1 overflow-y-auto p-2 scroll-smooth">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400 dark:text-slate-500 text-sm">
            لم يتم العثور على نتائج
          </div>
        ) : (
          <div className="grid gap-1">
            {filtered.map((surah) => {
              const isActive = currentSurah === surah.number;
              return (
                <button
                  key={surah.number}
                  onClick={() => onSelect(surah.number)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl text-right transition-all duration-200 group ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700'
                      : 'hover:bg-gray-50 dark:hover:bg-slate-700/50 border border-transparent'
                  }`}
                >
                  {/* Number circle */}
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-800/30 group-hover:text-emerald-600 dark:group-hover:text-emerald-400'
                  }`}>
                    {surah.number}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-gray-800 dark:text-gray-200 text-base leading-tight">
                      {surah.name}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                      {surah.numberOfAyahs} آية
                    </div>
                  </div>

                  {/* Revelation type badge */}
                  <span className={`flex-shrink-0 text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    surah.revelationType === 'Meccan'
                      ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
                      : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  }`}>
                    {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
