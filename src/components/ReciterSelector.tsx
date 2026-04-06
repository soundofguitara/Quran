'use client';

import { useState, useEffect, useRef } from 'react';
import { usePlayerStore } from '@/store/playerStore';
import type { Reciter } from '@/types';

interface ReciterSelectorProps {
  reciters: Reciter[];
}

export default function ReciterSelector({ reciters }: ReciterSelectorProps) {
  const { currentReciter, setReciter } = usePlayerStore();
  const [search, setSearch] = useState('');
  const [filteredList, setFilteredList] = useState<Reciter[]>([]);

  const allReciters = useRef(reciters);

  useEffect(() => {
    const valid = reciters.filter((r) => r.server && r.server.trim() !== '');
    allReciters.current = valid;
    setFilteredList(valid);
  }, [reciters]);

  useEffect(() => {
    if (!search.trim()) {
      setFilteredList(allReciters.current);
      return;
    }
    const q = search.trim();
    setFilteredList(
      allReciters.current.filter((r) => r.name.includes(q))
    );
  }, [search]);

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700">
      <div className="p-4 border-b border-gray-100 dark:border-slate-700">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-3">القرّاء</h2>
        {currentReciter && (
          <div className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1.5 rounded-lg mb-3">
            القارئ الحالي: {currentReciter.name}
          </div>
        )}
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن قارئ..."
            className="w-full px-4 py-2.5 pr-10 rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
            dir="rtl"
          />
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {filteredList.length === 0 ? (
          <div className="text-center py-12 text-gray-400 dark:text-slate-500 text-sm">
            لم يتم العثور على نتائج
          </div>
        ) : (
          <div className="grid gap-1">
            {filteredList.map((reciter) => {
              const isActive = currentReciter?.id === reciter.id;
              return (
                <button
                  key={reciter.id}
                  onClick={() => setReciter(reciter)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl text-right transition-all duration-200 group ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700'
                      : 'hover:bg-gray-50 dark:hover:bg-slate-700/50 border border-transparent'
                  }`}
                >
                  <div className={`flex-shrink-0 w-3 h-3 rounded-full transition-colors ${
                    isActive ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-slate-600'
                  }`} />
                  <span className={`text-sm ${
                    isActive
                      ? 'font-bold text-emerald-700 dark:text-emerald-300'
                      : 'text-gray-700 dark:text-gray-300'
                  }`}>
                    {reciter.name}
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
